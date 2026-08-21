import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions/v1';
import Razorpay from 'razorpay';
import { CallableContext } from 'firebase-functions/v1/https';
import * as crypto from 'crypto';

admin.initializeApp();

const RAZORPAY_WEBHOOK_SECRET =
    functions.config().razorpay?.webhook_secret ?? '';

type CartItem = {
    productId: string;
    quantity: number;
    size?: string;
    type?: string;
};

type ShippingInfo = {
    name: string;
    address: string;
    pincode: string;
    mobile: string;
};

type CreateOrderRequest = {
    amount: number; // IGNORED server-side; recomputed from Firestore prices
    userId: string;
    cartTotalItems: number;
    cartSnapshot: CartItem[];
    shipping?: ShippingInfo;
};

type CreateOrderResponse = {
    success: boolean;
    orderId: string;
    receipt: string;
    amount: number;
    currency: string;
    status: string;
    attempts: number;
    notes: Record<string, string>;
    createdAt: number;
};

interface OrderNotes {
    userId?: string;
    cartTotalItems?: number | string;
    [key: string]: any;
}

function getRazorpayClient(): Razorpay {
    const config = functions.config().razorpay;
    const { key_id, key_secret } = config ?? {};

    if (!key_id || !key_secret) {
        throw new functions.https.HttpsError(
            'failed-precondition',
            'Payment service is not configured.',
        );
    }

    return new Razorpay({ key_id, key_secret });
}

/**
 * Recomputes the order total from Firestore product documents.
 * The client-supplied amount is never trusted.
 */
async function computeServerSideAmount(
    db: admin.firestore.Firestore,
    cart: CartItem[],
): Promise<number> {
    const productIds = [...new Set(cart.map(i => i.productId))];

    const snaps = await Promise.all(
        productIds.map(id => db.collection('products').doc(id).get()),
    );

    const priceById = new Map<string, number>();
    snaps.forEach(snap => {
        if (snap.exists) {
            const data = snap.data() as { price?: number } | undefined;
            if (typeof data?.price === 'number' && data.price >= 0) {
                priceById.set(snap.id, data.price);
            }
        }
    });

    let total = 0;
    for (const item of cart) {
        const unitPrice = priceById.get(item.productId);

        if (unitPrice === undefined) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                `Unknown or invalid product in cart: ${item.productId}`,
            );
        }

        const qty = Number(item.quantity);
        if (!Number.isFinite(qty) || qty <= 0 || qty > 100) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'Invalid item quantity in cart.',
            );
        }

        total += unitPrice * qty;
    }

    // Match storefront display math: +10% GST, -5% discount, rounded to paise
    return Math.round(total * 1.10 * 0.95 * 100);
}

export const createRazorpayOrder = functions.https.onCall(
    async (
        data: CreateOrderRequest,
        context: CallableContext,
    ): Promise<CreateOrderResponse> => {
        // Auth gate — anonymous calls are rejected outright.
        if (!context.auth) {
            throw new functions.https.HttpsError(
                'unauthenticated',
                'You must be logged in to place an order.',
            );
        }

        // Identity is taken from the verified token, never from client payload.
        const uid = context.auth.uid;

        if (!Array.isArray(data.cartSnapshot) || data.cartSnapshot.length === 0) {
            throw new functions.https.HttpsError('invalid-argument', 'Cart is empty.');
        }
        if (data.cartSnapshot.length > 50) {
            throw new functions.https.HttpsError('invalid-argument', 'Cart is too large.');
        }

        try {
            const razorpay = getRazorpayClient();
            const db = admin.firestore();

            // SECURITY: amount always recomputed from trusted Firestore prices
            const amountInPaise = await computeServerSideAmount(db, data.cartSnapshot);

            const shipping = data.shipping ?? null;

            const order = await razorpay.orders.create({
                amount: amountInPaise,
                currency: 'INR',
                receipt: `order_${Date.now()}`,
                notes: {
                    userId: uid,
                    cartTotalItems: String(data.cartTotalItems ?? ''),
                    cartSnapshot: JSON.stringify(data.cartSnapshot),
                },
            });

            // Persist the order document up-front so webhook can merge into it.
            await db.collection('orders').doc(order.id).set(
                {
                    userId: uid,
                    status: 'pending',
                    amount: amountInPaise,
                    cart: data.cartSnapshot,
                    ...(shipping && {
                        shipping: {
                            name: String(shipping.name ?? '').slice(0, 200),
                            address: String(shipping.address ?? '').slice(0, 500),
                            pincode: String(shipping.pincode ?? '').slice(0, 12),
                            mobile: String(shipping.mobile ?? '').slice(0, 16),
                        },
                    }),
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                },
                { merge: true },
            );

            return {
                success: true,
                orderId: order.id,
                receipt: order.receipt ?? '',
                amount: typeof order.amount === 'string' ? parseInt(order.amount) : order.amount,
                currency: order.currency,
                status: order.status,
                attempts: order.attempts,
                notes: sanitizeNotes(order.notes),
                createdAt: Number(order.created_at),
            };
        } catch (error: any) {
            console.error('Razorpay create order failed:', {
                message: error.message,
                statusCode: error.statusCode,
            });

            if (error instanceof functions.https.HttpsError) throw error;

            throw new functions.https.HttpsError(
                'internal',
                'Unable to create Razorpay order. Please try again.',
            );
        }
    },
);

function sanitizeNotes(notes: Record<string, any> = {}): Record<string, string> {
    const sanitized: Record<string, string> = {};
    for (const [key, value] of Object.entries(notes)) {
        sanitized[key] = value != null ? String(value) : '';
    }
    return sanitized;
}

export const razorpayWebhook = functions.https.onRequest(async (req, res) => {
    const rawBody = (req as any).rawBody.toString('utf8');
    const signature = req.headers['x-razorpay-signature'] as string;

    if (!RAZORPAY_WEBHOOK_SECRET) {
        console.error('Webhook secret not configured');
        res.status(500).send('Webhook not configured');
        return;
    }

    const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

    // Timing-safe comparison prevents signature oracle attacks
    const valid =
        typeof signature === 'string' &&
        signature.length === expectedSignature.length &&
        crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));

    if (!valid) {
        console.error('Invalid webhook signature');
        res.status(400).send('Invalid signature');
        return;
    }

    const { event: evt, payload } = req.body;
    if (evt !== 'payment.captured' && evt !== 'payment.failed') {
        res.status(200).send('Event ignored');
        return;
    }

    const payment = payload.payment.entity;
    const orderId = payment.order_id;
    const isPaid = evt === 'payment.captured';
    const status = isPaid ? 'paid' : 'failed';

    const db = admin.firestore();
    const orderRef = db.collection('orders').doc(orderId);

    let notes: OrderNotes = {};
    try {
        const razorpay = getRazorpayClient();
        const orderDetails = await razorpay.orders.fetch(orderId);
        notes = orderDetails.notes || {};
    } catch (e) {
        console.error('Could not fetch order from Razorpay:', e);
    }

    const updateDoc = {
        razorpayOrder: {
            ...notes,
            id: orderId,
            status,
        },
        paymentInfo: {
            paymentId: isPaid ? payment.id : null,
            method: isPaid ? payment.method : null,
            amount: isPaid ? payment.amount : null,
            email: isPaid ? payment.email : null,
            contact: isPaid ? payment.contact : null,
            error: !isPaid ? payload.error : null,
        },
        updatedByWebhook: true,
        paidAt: isPaid ? admin.firestore.FieldValue.serverTimestamp() : null,
    };

    try {
        await orderRef.set(updateDoc, { merge: true });
        console.log(`Payment ${status} for ${orderId}`);
        res.status(200).send(`Payment ${status} recorded`);
    } catch (err) {
        console.error('Firestore error:', err);
        res.status(500).send('Error saving payment');
    }
});
