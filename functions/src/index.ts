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


/* -------------------------------------------------------------------------- */
/* Admin "Collect payment" — custom Razorpay charges                          */
/* -------------------------------------------------------------------------- */

export type CustomPaymentMode = 'link' | 'checkout';

type CreateCustomPaymentRequest = {
    /** Amount in rupees, entered by the signed-in admin. */
    amount: number;
    mode?: CustomPaymentMode;
    description?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
};

type CreateCustomPaymentResponse = {
    id: string;
    mode: CustomPaymentMode;
    amount: number;
    currency: string;
    status: string;
    shortUrl?: string;
    paymentLinkId?: string;
    orderId?: string;
};

const MIN_CUSTOM_PAYMENT_PAISE = 100; // ₹1
const MAX_CUSTOM_PAYMENT_PAISE = 5_000_000; // ₹50,000

/** Only admins may create arbitrary charges; identity comes from the verified token. */
async function assertAdmin(context: CallableContext): Promise<{ uid: string; email: string | null }> {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Sign in as an admin first.');
    }

    const uid = context.auth.uid;
    if (context.auth.token.role === 'admin') {
        return { uid, email: context.auth.token.email ?? null };
    }

    const snap = await admin.firestore().collection('users').doc(uid).get();
    const role = snap.exists ? (snap.data() as { role?: string } | undefined)?.role : undefined;

    if (role !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }

    return { uid, email: context.auth.token.email ?? null };
}

export const createCustomPayment = functions.https.onCall(
    async (
        data: CreateCustomPaymentRequest,
        context: CallableContext,
    ): Promise<CreateCustomPaymentResponse> => {
        const { uid, email } = await assertAdmin(context);

        const amountRupees = Number(data?.amount);
        if (!Number.isFinite(amountRupees) || amountRupees <= 0) {
            throw new functions.https.HttpsError('invalid-argument', 'Enter a valid amount.');
        }

        const amountPaise = Math.round(amountRupees * 100);
        if (amountPaise < MIN_CUSTOM_PAYMENT_PAISE || amountPaise > MAX_CUSTOM_PAYMENT_PAISE) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'Amount must be between ₹1 and ₹50,000.',
            );
        }

        const mode: CustomPaymentMode = data?.mode === 'checkout' ? 'checkout' : 'link';
        const description = String(data?.description ?? '').trim().slice(0, 190) || 'Counter sale';
        const customerName = String(data?.customerName ?? '').trim().slice(0, 100);
        const customerPhone = String(data?.customerPhone ?? '').trim().slice(0, 20);
        const customerEmail = String(data?.customerEmail ?? '').trim().slice(0, 120);

        const customer: Record<string, string> = {};
        if (customerName) customer.name = customerName;
        if (customerPhone) customer.contact = customerPhone;
        if (customerEmail) customer.email = customerEmail;

        try {
            const razorpay = getRazorpayClient();
            const db = admin.firestore();
            const paymentRef = db.collection('customPayments').doc();

            // Notes ride along on the payment entity, which lets the webhook settle
            // this record even when Razorpay reports a plain payment.captured event.
            const notes = {
                kind: 'custom_payment',
                customPaymentId: paymentRef.id,
                createdBy: uid,
            };

            const baseDoc = {
                amountPaise,
                amount: amountRupees,
                currency: 'INR',
                mode,
                description,
                status: 'created',
                createdBy: uid,
                createdByEmail: email,
                notes,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                ...(Object.keys(customer).length > 0 && { customer }),
            };

            if (mode === 'checkout') {
                const order = await razorpay.orders.create({
                    amount: amountPaise,
                    currency: 'INR',
                    receipt: `custom_${Date.now()}`,
                    notes,
                });

                await paymentRef.set(
                    { ...baseDoc, razorpayOrderId: order.id, status: order.status ?? 'created' },
                    { merge: true },
                );

                return {
                    id: paymentRef.id,
                    mode,
                    amount: amountPaise,
                    currency: 'INR',
                    status: String(order.status ?? 'created'),
                    orderId: order.id,
                };
            }

            const link = (await razorpay.paymentLink.create({
                amount: amountPaise,
                currency: 'INR',
                accept_partial: false,
                description,
                reference_id: paymentRef.id,
                notes,
                // Reminders need somewhere to go; avoid asking Razorpay to
                // send SMS/email reminders for a nameless walk-in charge.
                reminder_enable: Boolean(customerPhone || customerEmail),
                customer,
                ...(Object.keys(customer).length > 0 && {
                    notify: { sms: Boolean(customerPhone), email: Boolean(customerEmail) },
                }),
            })) as unknown as {
                id: string;
                short_url?: string;
                status?: string;
            };

            const shortUrl = typeof link.short_url === 'string' ? link.short_url : undefined;

            await paymentRef.set(
                {
                    ...baseDoc,
                    paymentLinkId: link.id,
                    ...(shortUrl && { shortUrl }),
                    status: String(link.status ?? 'created'),
                },
                { merge: true },
            );

            return {
                id: paymentRef.id,
                mode,
                amount: amountPaise,
                currency: 'INR',
                status: String(link.status ?? 'created'),
                ...(shortUrl && { shortUrl }),
                paymentLinkId: link.id,
            };
        } catch (error: any) {
            console.error('Razorpay custom payment failed:', {
                message: error?.message,
                statusCode: error?.statusCode,
            });

            if (error instanceof functions.https.HttpsError) throw error;

            throw new functions.https.HttpsError(
                'internal',
                'Could not create the payment. Please try again.',
            );
        }
    },
);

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

    const PAYMENT_EVENTS = ['payment.captured', 'payment.failed'];
    const PAYMENT_LINK_EVENTS = [
        'payment_link.paid',
        'payment_link.cancelled',
        'payment_link.expired',
    ];

    if (![...PAYMENT_EVENTS, ...PAYMENT_LINK_EVENTS].includes(evt)) {
        res.status(200).send('Event ignored');
        return;
    }

    const db = admin.firestore();

    // ---- Admin "Collect payment" links -------------------------------------
    // The link's reference_id is the customPayments document id.
    if (PAYMENT_LINK_EVENTS.includes(evt)) {
        const link = payload?.payment_link?.entity;
        const customPaymentId: string | undefined = link?.reference_id;

        if (!customPaymentId) {
            res.status(200).send('No reference id');
            return;
        }

        const linkStatus =
            evt === 'payment_link.paid'
                ? 'paid'
                : evt === 'payment_link.cancelled'
                  ? 'cancelled'
                  : 'expired';
        const linkPayment = payload?.payment?.entity;

        try {
            await db.collection('customPayments').doc(customPaymentId).set(
                {
                    status: linkStatus,
                    paymentLinkStatus: link.status ?? linkStatus,
                    ...(linkPayment && {
                        paymentInfo: {
                            paymentId: linkPayment.id ?? null,
                            method: linkPayment.method ?? null,
                            amount: linkPayment.amount ?? null,
                            email: linkPayment.email ?? null,
                            contact: linkPayment.contact ?? null,
                        },
                    }),
                    ...(linkStatus === 'paid' && {
                        paidAt: admin.firestore.FieldValue.serverTimestamp(),
                    }),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                },
                { merge: true },
            );
            res.status(200).send(`Payment link ${linkStatus}`);
        } catch (err) {
            console.error('Custom payment link update failed:', err);
            res.status(500).send('Error saving payment link');
        }
        return;
    }

    const payment = payload.payment.entity;
    const orderId = payment.order_id;
    const isPaid = evt === 'payment.captured';
    const status = isPaid ? 'paid' : 'failed';

    // Counter/checkout charges made through the admin tool are stored in
    // customPayments, not orders. Match by note first (works for link and order
    // flows), then by Razorpay order id.
    const customPaymentId: string | undefined = payment.notes?.customPaymentId;
    let customRef: admin.firestore.DocumentReference | null = customPaymentId
        ? db.collection('customPayments').doc(customPaymentId)
        : null;

    if (!customRef && orderId) {
        const snap = await db
            .collection('customPayments')
            .where('razorpayOrderId', '==', orderId)
            .limit(1)
            .get();
        if (!snap.empty) customRef = snap.docs[0].ref;
    }

    if (customRef) {
        try {
            await customRef.set(
                {
                    status,
                    ...(orderId && { razorpayOrderId: orderId }),
                    paymentInfo: {
                        paymentId: isPaid ? payment.id : null,
                        method: isPaid ? payment.method : null,
                        amount: isPaid ? payment.amount : null,
                        email: isPaid ? payment.email : null,
                        contact: isPaid ? payment.contact : null,
                        error: !isPaid ? payload.error ?? null : null,
                    },
                    ...(isPaid && { paidAt: admin.firestore.FieldValue.serverTimestamp() }),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                },
                { merge: true },
            );
            res.status(200).send(`Custom payment ${status}`);
        } catch (err) {
            console.error('Custom payment update failed:', err);
            res.status(500).send('Error saving custom payment');
        }
        return;
    }

    if (!orderId) {
        res.status(200).send('No order id');
        return;
    }

    const orderRef = db.collection('orders').doc(orderId);

    // Never create phantom orders for payments we do not recognise.
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) {
        console.warn(`Webhook for unknown order ${orderId} — ignored`);
        res.status(200).send('Unknown order ignored');
        return;
    }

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
