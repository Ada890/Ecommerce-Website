import {
    ORDER_STATUSES,
    type CartEntry,
    type FirestoreTimestampLike,
    type NormalizedOrder,
    type OrderStatus,
    type OrderWithId,
    type ShippingInfo,
} from '@/types/type';

function isOrderStatus(value: unknown): value is OrderStatus {
    return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object';
}

function parseCartItems(rawSnapshot: unknown, fallbackCart: unknown): CartEntry[] {
    const candidate = rawSnapshot ?? fallbackCart;
    let list: unknown = candidate;

    if (typeof candidate === 'string') {
        try {
            list = JSON.parse(candidate);
        } catch {
            return [];
        }
    }

    if (!Array.isArray(list)) return [];

    const entries: CartEntry[] = [];
    for (const entry of list) {
        if (isRecord(entry)) {
            const productId = typeof entry.productId === 'string' ? entry.productId : '';
            const quantity = Number(entry.quantity ?? 0);
            if (productId && Number.isFinite(quantity) && quantity > 0) {
                const item: CartEntry = { productId, quantity };
                if (typeof entry.size === 'string' && entry.size) item.size = entry.size;
                if (typeof entry.type === 'string' && entry.type) item.type = entry.type;
                entries.push(item);
            }
        }
    }
    return entries;
}

function timestampToMs(ts?: FirestoreTimestampLike | null, fallbackEpochSeconds?: number): number {
    if (ts && typeof ts.seconds === 'number') {
        const nanos = typeof ts.nanoseconds === 'number' ? ts.nanoseconds : 0;
        return ts.seconds * 1000 + nanos / 1e6;
    }
    if (typeof fallbackEpochSeconds === 'number' && Number.isFinite(fallbackEpochSeconds)) {
        return fallbackEpochSeconds > 1e12 ? fallbackEpochSeconds : fallbackEpochSeconds * 1000;
    }
    return 0;
}

function normalizeShipping(raw?: Partial<ShippingInfo> | null): ShippingInfo | null {
    if (!raw || typeof raw !== 'object') return null;
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    const address = typeof raw.address === 'string' ? raw.address.trim() : '';
    const pincode = typeof raw.pincode === 'string' ? raw.pincode.trim() : '';
    const mobile = typeof raw.mobile === 'string' ? raw.mobile.trim() : '';
    if (!name && !address && !pincode && !mobile) return null;
    return { name, address, pincode, mobile };
}

/**
 * Normalizes all historical and current Firestore order document shapes into a single,
 * null-safe `NormalizedOrder` structure so Admin and Customer order views never crash.
 */
export function normalizeOrder(
    order: OrderWithId,
    userMap?: ReadonlyMap<string, { name?: string; email?: string; phone?: string }>,
): NormalizedOrder {
    const rzp = order.razorpayOrder;
    const pay = order.paymentInfo;
    const notes = rzp?.notes;

    const rawStatus = rzp?.status ?? order.status;
    const status: OrderStatus = isOrderStatus(rawStatus) ? rawStatus : 'pending';

    const rawAmount = pay?.amount ?? rzp?.amount ?? order.amount ?? 0;
    const amountPaise = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 0;
    const amountRupees = amountPaise / 100;

    const items = parseCartItems(rzp?.cartSnapshot ?? notes?.cartSnapshot, order.cart);
    const computedItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const explicitCount = Number(
        rzp?.cartTotalItems ?? notes?.cartTotalItems ?? order.cartTotalItems ?? computedItemsCount,
    );
    const totalItemsCount =
        Number.isFinite(explicitCount) && explicitCount > 0 ? explicitCount : computedItemsCount;

    const userId =
        (typeof order.userId === 'string' && order.userId) ||
        (typeof notes?.userId === 'string' && notes.userId) ||
        null;

    const matchedUser = userId && userMap ? userMap.get(userId) : undefined;
    const shipping = normalizeShipping(order.shipping);

    const customerName =
        (shipping?.name && shipping.name) ||
        (matchedUser?.name && matchedUser.name.trim()) ||
        null;

    const customerEmail =
        (typeof pay?.email === 'string' && pay.email !== 'void@razorpay.com' ? pay.email : null) ||
        matchedUser?.email ||
        (typeof pay?.email === 'string' ? pay.email : null) ||
        null;

    const customerPhone =
        shipping?.mobile ||
        (typeof pay?.contact === 'string' ? pay.contact : null) ||
        matchedUser?.phone ||
        null;

    const paymentId = typeof pay?.paymentId === 'string' && pay.paymentId ? pay.paymentId : null;
    const paymentMethod = typeof pay?.method === 'string' && pay.method ? pay.method : null;

    let errorDescription: string | null = null;
    if (isRecord(pay?.error)) {
        if (typeof pay.error.description === 'string' && pay.error.description) {
            errorDescription = pay.error.description;
        } else if (typeof pay.error.reason === 'string' && pay.error.reason) {
            errorDescription = pay.error.reason;
        }
    }

    const placedAtMs = timestampToMs(
        order.placedAt ?? order.createdAt ?? order.paidAt,
        rzp?.createdAt,
    );
    const placedAtDate = placedAtMs > 0 ? new Date(placedAtMs) : null;

    return {
        id: order.id,
        userId,
        status,
        amountPaise,
        amountRupees,
        items,
        totalItemsCount,
        paymentId,
        paymentMethod,
        customerName,
        customerEmail,
        customerPhone,
        shipping,
        errorDescription,
        placedAtDate,
        placedAtMs,
        raw: order,
    };
}