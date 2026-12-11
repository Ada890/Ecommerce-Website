import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '@redux/store';
import { setCart } from '@redux/cartSlice';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { doc, getDoc } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import toast from 'react-hot-toast';
import { STORE_NAME } from '@constants/constants';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, FieldLabel, FieldError } from '@/components/ui/Input';
import type {
    ShippingInfo,
    CreateOrderRequest,
    CreateOrderResponse,
    PaymentFailedPayload,
    EnrichedCartItem,
    Order,
} from '@/types/type';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUser } from '@hooks/useUser';
import { loadRazorpaySDK } from '@/utility/razorpay';

const CheckoutPage: React.FC = () => {
    usePageMeta(
        'Secure Checkout — NavBharat Khadi',
        'Complete your order with secure Razorpay payment.',
        { noindex: true },
    );
    const { products } = useContext(MyContext);
    const { uid } = useUser();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const cart = useSelector((state: RootState) => state.cart);

    const enriched = cart
        .map(entry => {
            const prod = products.find(p => p.id === entry.productId);
            if (!prod) return null;

            const enrichedItem: EnrichedCartItem = {
                product: prod,
                quantity: entry.quantity,
            };
            if (entry.size !== undefined) enrichedItem.size = entry.size;
            if (entry.type !== undefined) enrichedItem.type = entry.type;

            return enrichedItem;
        })
        .filter((x): x is EnrichedCartItem => x !== null);

    const totalItems = enriched.reduce((sum, e) => sum + e.quantity, 0);
    const subtotal = enriched.reduce((sum, o) => sum + o.product.price * o.quantity, 0);
    // Mirrors the server calculation in `createRazorpayOrder` so the charged
    // amount always matches what the customer sees (+10% GST, -5% discount).
    const payablePaise = Math.round(subtotal * 1.10 * 0.95 * 100);
    const payableAmount = payablePaise / 100;
    const totalAmount = payableAmount;

    const [form, setForm] = useState<ShippingInfo>({
        name: '',
        address: '',
        pincode: '',
        mobile: '',
    });
    const [errors, setErrors] = useState<Record<keyof ShippingInfo, string>>({
        name: '',
        address: '',
        pincode: '',
        mobile: '',
    });
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        const errs: Record<keyof ShippingInfo, string> = {
            name: '',
            address: '',
            pincode: '',
            mobile: '',
        };
        if (!form.name.trim()) errs.name = 'Name is required';
        if (!form.address.trim()) errs.address = 'Address is required';
        if (!/^[0-9]{6}$/.test(form.pincode)) errs.pincode = 'Pincode must be 6 digits';
        if (!/^\+?[0-9]{10,12}$/.test(form.mobile)) errs.mobile = 'Mobile must be 10–12 digits';
        setErrors(errs);
        return !Object.values(errs).some(Boolean);
    };

    const handleChange =
        (field: keyof ShippingInfo) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            setForm({ ...form, [field]: e.target.value });
            setErrors({ ...errors, [field]: '' });
        };

    const onPaymentSuccess = (data: CreateOrderResponse) => {
        const orderRef = doc(fireDB, 'orders', data.orderId);

        let attempts = 0;
        const maxAttempts = 20;
        const interval = 1500;

        const intervalId = setInterval(async () => {
            try {
                const snap = await getDoc(orderRef);
                const order = snap.data() as Partial<Order> | undefined;

                if (order?.razorpayOrder?.status === 'paid' || order?.status === 'paid') {
                    clearInterval(intervalId);
                    dispatch(setCart([]));
                    void navigate('/orders');
                    toast.success('Payment successful!');
                } else if (attempts++ >= maxAttempts) {
                    clearInterval(intervalId);
                    toast.error(
                        'Payment success, but confirmation timed out. Please check your orders.',
                    );
                    void navigate('/orders');
                }
            } catch {
                clearInterval(intervalId);
                toast.error('Error verifying payment.');
            }
        }, interval);
    };

    const onPaymentFailure = (failure: PaymentFailedPayload) => {
        setLoading(false);
        toast.error(failure.error.description || 'Payment failed. Please try again.');
        void navigate('/orders');
    };

    const handleSubmit = async () => {
        if (!validate() || loading) return;
        setLoading(true);

        try {
            await loadRazorpaySDK();
            const functions = getFunctions();
            const fn = httpsCallable<CreateOrderRequest, CreateOrderResponse>(
                functions,
                'createRazorpayOrder',
            );

            const { data } = await fn({
                amount: totalAmount,
                userId: uid,
                cartTotalItems: totalItems,
                cartSnapshot: cart.map(i => ({
                    productId: i.productId,
                    quantity: i.quantity,
                    size: i.size,
                    type: i.type,
                })),
                shipping: form,
            });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.amount,
                currency: data.currency,
                name: STORE_NAME,
                description: 'Order Payment',
                order_id: data.orderId,
                handler: () => onPaymentSuccess(data),
                modal: { ondismiss: () => setLoading(false) },
                prefill: { name: form.name, contact: form.mobile },
                theme: { color: '#3b4a8c' },
            };

            if (!window.Razorpay) {
                toast.error('Payment SDK failed to load. Please refresh and try again.');
                setLoading(false);
                return;
            }
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (f: PaymentFailedPayload) => onPaymentFailure(f));
            rzp.open();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not start payment');
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="mx-auto mt-2 w-full max-w-2xl px-4 py-8 sm:px-0">
                <div className="rounded-card border border-line bg-surface-raised shadow-card">
                    <div className="rounded-t-card border-b border-line bg-surface-alt px-6 py-5 sm:px-8">
                        <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong">
                            Shipping &amp; Payment
                        </h1>
                        <p className="mt-1 text-sm text-content-muted">
                            {totalItems} item{totalItems === 1 ? '' : 's'} ·{' '}
                            <span className="font-semibold text-content-strong">
                                ₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                            </span>{" "}
                            <span className="text-content-muted">incl. GST, after 5% discount</span>
                        </p>
                    </div>

                    <div className="space-y-5 p-6 sm:p-8">
                        <div>
                            <FieldLabel htmlFor="checkout-name">Full Name</FieldLabel>
                            <Input
                                id="checkout-name"
                                type="text"
                                value={form.name}
                                onChange={handleChange('name')}
                                placeholder="Your Name"
                                autoComplete="name"
                            />
                            <FieldError message={errors.name} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="checkout-address">Delivery Address</FieldLabel>
                            <Textarea
                                id="checkout-address"
                                value={form.address}
                                onChange={handleChange('address')}
                                placeholder="House no., street, city, state"
                                rows={3}
                                autoComplete="street-address"
                            />
                            <FieldError message={errors.address} />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <FieldLabel htmlFor="checkout-pincode">Pincode</FieldLabel>
                                <Input
                                    id="checkout-pincode"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={form.pincode}
                                    onChange={handleChange('pincode')}
                                    placeholder="6-digit PIN"
                                    autoComplete="postal-code"
                                />
                                <FieldError message={errors.pincode} />
                            </div>
                            <div>
                                <FieldLabel htmlFor="checkout-mobile">Mobile Number</FieldLabel>
                                <Input
                                    id="checkout-mobile"
                                    type="tel"
                                    value={form.mobile}
                                    onChange={handleChange('mobile')}
                                    placeholder="+91XXXXXXXXXX"
                                    autoComplete="tel"
                                />
                                <FieldError message={errors.mobile} />
                            </div>
                        </div>

                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            loading={loading}
                            size="lg"
                            className="w-full"
                        >
                            {loading
                                ? 'Processing…'
                                : `Pay ₹${totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
                        </Button>
                        <p className="text-center text-xs text-content-muted">
                            Payments are processed securely by Razorpay. We never store your card
                            details.
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default CheckoutPage;