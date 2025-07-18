import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '@redux/store';
import { setCart } from '@redux/cartSlice';
import { getFunctions, httpsCallable } from 'firebase/functions';
import {getFirestore, doc, serverTimestamp, setDoc, getDoc} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { STORE_NAME } from '@constants/constants';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import {Product} from "@/types/type.ts";

interface ShippingInfo { name: string; address: string; pincode: string; mobile: string; }
interface CreateOrderResponse { orderId: string; amount: number; currency: string; }
interface PaymentFailedPayload { error: { code: string; description: string }; }

declare global { interface Window { Razorpay: any } }

async function loadRazorpaySDK(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve();
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Razorpay SDK failed to load'));
        document.body.appendChild(script);
    });
}

const CheckoutPage: React.FC = () => {
    const { mode, products } = useContext(MyContext);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const cart = useSelector((state: RootState) => state.cart);
    console.log('Cart contents:', cart);

    const enriched = cart
        .map(entry => {
            const prod = products.find(p => p.id === entry.productId);
            return prod ? { product: prod, quantity: entry.quantity } : null;
        })
        .filter((x): x is { product: Product; quantity: number } => !!x);


    const totalItems = enriched.reduce((sum, e) => sum + e.quantity, 0);
    const totalAmount = enriched.reduce(
        (sum, e) => sum + e.quantity * Number(e.product.price),
        0
    );

    // Form state
    const [form, setForm] = useState<ShippingInfo>({ name: '', address: '', pincode: '', mobile: '' });
    const [errors, setErrors] = useState<Record<keyof ShippingInfo, string>>({ name: '', address: '', pincode: '', mobile: '' });
    const [loading, setLoading] = useState(false);

    // Classes based on mode
    const bgClass = mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
    const inputClass = mode === 'dark'
        ? 'bg-gray-700 text-white border-gray-600'
        : 'bg-gray-100 text-gray-900 border-gray-300';
    const buttonClass = mode === 'dark'
        ? 'bg-blue-600 hover:bg-blue-700 text-white'
        : 'bg-blue-500 hover:bg-blue-600 text-white';

    // Validation
    const validate = (): boolean => {
        const errs: Record<keyof ShippingInfo, string> = { name: '', address: '', pincode: '', mobile: '' };
        if (!form.name.trim()) errs.name = 'Name is required';
        if (!form.address.trim()) errs.address = 'Address is required';
        if (!/^[0-9]{6}$/.test(form.pincode)) errs.pincode = 'Pincode must be 6 digits';
        if (!/^\+?[0-9]{10,12}$/.test(form.mobile)) errs.mobile = 'Mobile must be 10–12 digits';
        setErrors(errs);
        return !Object.values(errs).some(Boolean);
    };

    const handleChange = (field: keyof ShippingInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [field]: e.target.value });
        setErrors({ ...errors, [field]: '' });
    };

    const onPaymentSuccess = async (data: CreateOrderResponse) => {
        const db = getFirestore();
        const orderRef = doc(db, 'orders', data.orderId);

        let attempts = 0;
        const maxAttempts = 20;
        const interval = 1500;

        const intervalId = setInterval(async () => {
            try {
                const snap = await getDoc(orderRef);
                const order = snap.data();

                if (order?.razorpayOrder?.status === 'paid') {
                    clearInterval(intervalId);
                    dispatch(setCart([]));
                    navigate('/orders');
                    toast.success('Payment successful!');
                } else if (attempts++ >= maxAttempts) {
                    clearInterval(intervalId);
                    toast.error('Payment success, but confirmation timed out. Please check your orders.');
                    navigate('/orders');
                }
            } catch (err) {
                console.error('Polling error:', err);
                clearInterval(intervalId);
                toast.error('Error verifying payment.');
            }
        }, interval);
    };


    const onPaymentFailure = async (failure: PaymentFailedPayload, data: CreateOrderResponse) => {
        try {
            const db = getFirestore();
            await setDoc(
                doc(db, 'orders', data.orderId),
                {
                    razorpayOrder: { ...data, status: 'failed' },
                    paymentInfo: { error: failure.error },
                    placedAt: serverTimestamp(),
                },
                { merge: true }
            );
            toast.error(failure.error.description || 'Payment failed');
        } catch (err) {
            console.error('❌ Error saving failed payment:', err);
            toast.error('Payment failed and could not be saved');
        } finally {
            setLoading(false);
            navigate('/orders');
        }
    };


    const handleSubmit = async () => {
        if (!validate() || loading) return;
        setLoading(true);

        try {
            await loadRazorpaySDK();
            const functions = getFunctions();
            const fn = httpsCallable<{ amount: number; userId: string; cartTotalItems: number; cartSnapshot: { productId: string; quantity: number }[] }, CreateOrderResponse>(functions, 'createRazorpayOrder');
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            const { data } = await fn({
                amount: totalAmount,
                userId: user.uid,
                cartTotalItems: totalItems,
                cartSnapshot: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
            });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID!,
                amount: data.amount,
                currency: data.currency,
                name: STORE_NAME,
                description: 'Order Payment',
                order_id: data.orderId,
                handler: () => onPaymentSuccess(data),
                modal: { ondismiss: () => setLoading(false) },
                prefill: { name: form.name, contact: form.mobile },
                theme: { color: '#3399cc' },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (f: PaymentFailedPayload) => onPaymentFailure(f, data));
            rzp.open();
        } catch (err: any) {
            toast.error(err.message || 'Could not start payment');
            setLoading(false);
        }
    };


    return (
        <Layout>
            <div className={`max-w-lg w-full mx-auto mt-6 px-4 sm:px-6 md:px-8 py-6 rounded-2xl shadow-md ${bgClass}`}>
                <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center">Shipping & Payment</h1>

                {/* Name */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Full Name</label>
                    <input
                        type="text"
                        value={form.name}
                        onChange={handleChange('name')}
                        className={`w-full p-3 border rounded-xl outline-none focus:ring-2 transition-all duration-200 ${inputClass}`}
                        placeholder="Your Name"
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>

                {/* Address */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Address</label>
                    <textarea
                        value={form.address}
                        onChange={handleChange('address')}
                        className={`w-full p-3 border rounded-xl outline-none focus:ring-2 transition-all duration-200 ${inputClass}`}
                        placeholder="Full Delivery Address"
                        rows={3}
                    />
                    {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                </div>

                {/* Pincode */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Pincode</label>
                    <input
                        type="text"
                        value={form.pincode}
                        onChange={handleChange('pincode')}
                        className={`w-full p-3 border rounded-xl outline-none focus:ring-2 transition-all duration-200 ${inputClass}`}
                        placeholder="6-digit PIN"
                    />
                    {errors.pincode && <p className="text-red-500 text-sm mt-1">{errors.pincode}</p>}
                </div>

                {/* Mobile */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Mobile Number</label>
                    <input
                        type="text"
                        value={form.mobile}
                        onChange={handleChange('mobile')}
                        className={`w-full p-3 border rounded-xl outline-none focus:ring-2 transition-all duration-200 ${inputClass}`}
                        placeholder="+91XXXXXXXXXX"
                    />
                    {errors.mobile && <p className="text-red-500 text-sm mt-1">{errors.mobile}</p>}
                </div>

                {/* Pay Button */}
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className={`w-full py-3 mt-4 text-base font-semibold rounded-xl transition-all duration-200 shadow-sm disabled:opacity-50 ${buttonClass}`}
                >
                    {loading ? 'Processing…' : `Pay ₹${totalAmount.toLocaleString('en-IN')}`}
                </button>
            </div>
        </Layout>
    );

};

export default CheckoutPage;
