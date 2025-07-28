import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions/v1';
import Razorpay from 'razorpay';
import { CallableContext } from 'firebase-functions/v1/https';
import * as crypto from 'crypto';

admin.initializeApp();

const RAZORPAY_WEBHOOK_SECRET = 'l8a9l0a@AD';


// Define request/response types
type CartItem = {
    productId: string;
    quantity: number;
    size?: string;
    type?: string;
};

type CreateOrderRequest = {
    amount: number;
    userId: string;
    cartTotalItems: number;
    cartSnapshot: CartItem[];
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

export const createRazorpayOrder = functions.https.onCall(
    async (
        data: CreateOrderRequest,
        context: CallableContext
    ): Promise<CreateOrderResponse> => {
        try {
            const config = functions.config().razorpay;
            const { key_id, key_secret } = config;

            if (!key_id || !key_secret) {
                throw new Error('Missing Razorpay credentials in functions.config()');
            }

            const razorpay = new Razorpay({ key_id, key_secret });
            const amountInPaise = data.amount * 100;

            const order = await razorpay.orders.create({
                amount: amountInPaise,
                currency: 'INR',
                receipt: `order_${Date.now()}`,
                notes: {
                    userId: data.userId,
                    cartTotalItems: String(data.cartTotalItems),
                    cartSnapshot: JSON.stringify(data.cartSnapshot),
                },
            });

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
            console.error('💥 Razorpay create order failed:', {
                message: error.message,
                statusCode: error.statusCode,
                description: error.description || error.error || 'No description',
                stack: error.stack,
            });

            throw new functions.https.HttpsError(
                'internal',
                `Unable to create Razorpay order: ${error.description || error.message}`
            );
        }
    }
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
    const event = req.body;

    const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

    if (signature !== expectedSignature) {
        console.error('⚠️ Invalid signature');
        res.status(400).send('Invalid signature');
        return;
    }

    const { event: evt, payload } = event;
    if (evt !== 'payment.captured' && evt !== 'payment.failed') {
        res.status(200).send('Event ignored');
        return;
    }

    const payment = payload.payment.entity;
    const orderId = payment.order_id;
    const isPaid = evt === 'payment.captured';
    const status = isPaid ? 'paid' : 'failed';

    const db= admin.firestore();
    const orderRef = db.collection('orders').doc(orderId)

    const config = functions.config().razorpay;
    const { key_id, key_secret } = config;
    const razorpay = new Razorpay({ key_id, key_secret })
    let notes: OrderNotes = {};
    try {
        const orderDetails = await razorpay.orders.fetch(orderId);
        notes = orderDetails.notes || {};
    } catch (e) {
        console.error('⚠️ Could not fetch order from Razorpay:', e);
    }
    const userId = notes.userId || null;
    const cartTotalItems = Number(notes.cartTotalItems || 0);


    const updateDoc = {
        userId,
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
        cartTotalItems,
        updatedByWebhook: true,
        placedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    try {
        await orderRef.set(updateDoc, { merge: true });
        console.log(`✅ Payment ${status} for ${orderId}`);
        res.status(200).send(`Payment ${status} recorded`);
    } catch (err) {
        console.error('❌ Firestore error:', err);
        res.status(500).send('Error saving payment');
    }
});
