import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions/v1';
import Razorpay from 'razorpay';
import { CallableContext } from 'firebase-functions/v1/https';

admin.initializeApp();

// Define request/response types
type CartItem = {
    productId: string;
    quantity: number;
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

