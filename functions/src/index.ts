import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions/v1';
import Razorpay from 'razorpay';
import { CallableContext } from 'firebase-functions/v1/https';

// Initialize Firebase Admin
admin.initializeApp();

// Define types for request/response
type CreateOrderRequest = { amount: number };
type CreateOrderResponse = {
    success: boolean;
    orderId: string;
    amount: number | string;
    currency: string;
};

export const createRazorpayOrder = functions.https.onCall(
    async (
        data: CreateOrderRequest,
        context: CallableContext
    ): Promise<CreateOrderResponse> => {
        try {
            // Load Razorpay credentials from environment config
            const config = functions.config().razorpay;
            console.log('🔥 Loaded config:', JSON.stringify(config));

            const { key_id, key_secret } = config;
            if (!key_id || !key_secret) {
                throw new Error('Missing Razorpay credentials in functions.config()');
            }

            // Initialize Razorpay client
            const razorpay = new Razorpay({ key_id, key_secret });
            const amountInPaise = data.amount * 100;

            // Create the order
            const order = await razorpay.orders.create({
                amount: amountInPaise,
                currency: 'INR',
                receipt: `rcpt_${Date.now()}`,
            });

            return {
                success: true,
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
            };
        } catch (error: any) {
            // Detailed error logging
            console.error('💥 Razorpay create order failed:', {
                message: error.message,
                statusCode: error.statusCode,
                description: error.description || error.error || 'No description',
                stack: error.stack,
            });

            // Surface specific error message back to client (avoid leaking secrets)
            const clientMessage = error.description || error.message || 'Unable to create Razorpay order';
            throw new functions.https.HttpsError(
                'internal',
                `Unable to create Razorpay order: ${clientMessage}`
            );
        }
    }
);
