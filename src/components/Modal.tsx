// src/components/Modal.tsx
import React, { useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import { getFunctions, httpsCallable } from 'firebase/functions';
import type { ModalProps, PaymentFailedPayload, CreateOrderResponse } from '@/types/type';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCart } from '@redux/cartSlice';
import type { AppDispatch } from '@redux/store';
import { STORE_NAME } from '@constants/constants';
import toast from 'react-hot-toast';

declare global {
    interface Window { Razorpay: any }
}

function loadRazorpaySDK(): Promise<void> {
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

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, mode, amount, cartSnapshot, cartTotalItems }) => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [pincode, setPincode] = useState('');
    const [mobile, setMobile] = useState('');
    const [errors, setErrors] = useState({ name: '', address: '', pincode: '', mobile: '' });
    const [loading, setLoading] = useState(false);

    const db = getFirestore();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    if (!isOpen) return null;

    const stored = localStorage.getItem('user');
    const userId = stored ? JSON.parse(stored).uid : '';

    const cardClass = mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
    const inputClass = mode === 'dark' ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-100 text-gray-900 border-gray-300';
    const buttonClass = mode === 'dark' ? 'bg-blue-600 hover:bg-blue-700 text-white rounded-2xl' : 'bg-blue-500 hover:bg-blue-600 text-white rounded-2xl';

    // Validation helpers
    const validateName = (v: string) => /^[A-Za-z ]+$/.test(v);
    const validatePincode = (v: string) => /^[0-9]{6}$/.test(v);
    const validateMobile = (v: string) => /^\+?[0-9]{10,12}$/.test(v);

    // 2. Success handler
    const onPaymentSuccess = async (paymentResult: any, orderData: CreateOrderResponse, shippingInfo: any) => {
        try {
            const baseRecord = {
                ...shippingInfo,
                razorpayOrder: orderData,
                paymentInfo: {
                    paymentId: paymentResult.razorpay_payment_id,
                    signature: paymentResult.razorpay_signature,
                },
                placedAt: serverTimestamp(),
            };
            const paidRecord = { ...baseRecord, razorpayOrder: { ...orderData, status: 'paid' } };
            await setDoc(doc(db, 'orders', orderData.orderId), paidRecord, { merge: true });
            dispatch(setCart([]));
            navigate('/orders');
        } catch (err) {
            console.error('Error in payment success handler:', err);
            toast.error('Something went wrong post-payment.');
        } finally {
            setLoading(false);
        }
    };

    // 3. Failure handler
    const onPaymentFailure = async (failure: PaymentFailedPayload, orderData: CreateOrderResponse) => {
        try {
            const failRecord = {
                razorpayOrder: { ...orderData, status: 'failed' },
                paymentInfo: { error: failure.error },
                placedAt: serverTimestamp(),
            };
            await setDoc(doc(db, 'orders', orderData.orderId), failRecord, { merge: true });
            toast.error(failure.error.description || 'Payment failed. Please try again.');
        } catch (err) {
            console.error('Error in payment failure handler:', err);
        } finally {
            setLoading(false);
        }
    };

    // 4. Main order logic
    const handleOrderNow = async () => {
        // Validate fields
        const errs = { name: '', address: '', pincode: '', mobile: '' };
        if (!name.trim()) errs.name = 'Name is required';
        else if (!validateName(name)) errs.name = 'Only letters & spaces';
        if (!address.trim()) errs.address = 'Address is required';
        if (!pincode.trim()) errs.pincode = 'Pincode is required';
        else if (!validatePincode(pincode)) errs.pincode = 'Must be exactly 6 digits';
        if (!mobile.trim()) errs.mobile = 'Mobile is required';
        else if (!validateMobile(mobile)) errs.mobile = 'Must be 10–12 digits, may include +';
        setErrors(errs);
        if (Object.values(errs).some(e => e)) return;

        setLoading(true);
        try {
            await loadRazorpaySDK();
            const functions = getFunctions();
            const fn = httpsCallable<
                { amount: number; userId: string; cartTotalItems: number;
                    cartSnapshot: { productId: string; quantity: number }[];
                }, CreateOrderResponse
            >(functions, 'createRazorpayOrder');
            const { data } = await fn({ amount, userId, cartTotalItems, cartSnapshot });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID!,
                amount: data.amount,
                currency: data.currency,
                name: STORE_NAME,
                description: 'Order Payment',
                order_id: data.orderId,
                handler: (res: any) => onPaymentSuccess(res, data, { userId, name, address, pincode, mobile, cartSnapshot, cartTotalItems }),
                modal: { ondismiss: () => setLoading(false) },
                prefill: { name, contact: mobile },
                theme: { color: '#3399cc' }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (failure: PaymentFailedPayload) => onPaymentFailure(failure, data));
            const opened = rzp.open();
            if (opened === false) {
                throw new Error('Popup blocked');
            }
        } catch (err: any) {
            console.error('Payment init failed:', err);
            toast.error(err.message || 'Could not start payment');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-transparent backdrop-blur-md">
            <div className="relative w-full max-w-md px-4">
                <div className={`relative p-6 rounded-lg shadow-lg ${cardClass} border border-gray-300`}>
                    <button onClick={onClose} className="absolute -top-3 -right-3 bg-gray-300 p-1 rounded-full hover:bg-gray-400">
                        <AiOutlineClose size={14} className="text-gray-800" />
                    </button>
                    <h2 className="text-xl font-bold mb-4 text-center">Enter Shipping Details</h2>

                    {/* Name */}
                    <label className="block text-sm mb-1">Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="Your Name"
                    />
                    {errors.name && <p className="text-red-500 text-sm mb-2">{errors.name}</p>}

                    {/* Address */}
                    <label className="block text-sm mt-3 mb-1">Address</label>
                    <textarea
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="Your Address"
                    />
                    {errors.address && <p className="text-red-500 text-sm mb-2">{errors.address}</p>}

                    {/* Pincode */}
                    <label className="block text-sm mt-3 mb-1">Pincode</label>
                    <input
                        type="text"
                        value={pincode}
                        onChange={e => setPincode(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="6-digit Pincode"
                    />
                    {errors.pincode && <p className="text-red-500 text-sm mb-2">{errors.pincode}</p>}

                    {/* Mobile */}
                    <label className="block text-sm mt-3 mb-1">Mobile</label>
                    <input
                        type="text"
                        value={mobile}
                        onChange={e => setMobile(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="+91XXXXXXXXXX"
                    />
                    {errors.mobile && <p className="text-red-500 text-sm mb-2">{errors.mobile}</p>}

                    {/* Pay Button */}
                    <button
                        onClick={handleOrderNow}
                        disabled={loading}
                        className={`w-full mt-4 py-2 text-lg font-semibold ${buttonClass}`}
                    >
                        {loading ? 'Processing…' : 'Proceed to Pay'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Modal;
