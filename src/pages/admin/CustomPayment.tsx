import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFunctions, httpsCallable } from 'firebase/functions';
import {
    collection,
    limit,
    onSnapshot,
    orderBy,
    query,
    type Timestamp,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import {
    FaCheckCircle,
    FaCopy,
    FaExternalLinkAlt,
    FaPlusCircle,
    FaWhatsapp,
} from 'react-icons/fa';
import { FiChevronLeft } from 'react-icons/fi';
import Layout from '@components/Layout';
import { Badge, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FieldLabel, Input } from '@/components/ui/Input';
import { STORE_NAME } from '@constants/constants';
import { fireDB } from '@/firebase/FirebaseConfig';
import { usePageMeta } from '@/hooks/usePageMeta';
import { loadRazorpaySDK } from '@/utility/razorpay';
import type {
    CreateCustomPaymentRequest,
    CreateCustomPaymentResponse,
    CustomPaymentMode,
    CustomPaymentRecord,
    FirestoreTimestampLike,
    PaymentFailedPayload,
} from '@/types/type';

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];
const MIN_AMOUNT = 1;
const MAX_AMOUNT = 50000;

function toDate(value?: Timestamp | FirestoreTimestampLike | null): Date | null {
    if (!value) return null;
    if (typeof (value as Timestamp).toDate === 'function') return (value as Timestamp).toDate();
    const seconds = (value as FirestoreTimestampLike).seconds;
    return typeof seconds === 'number' ? new Date(seconds * 1000) : null;
}

function statusVariant(status: string): 'success' | 'warning' | 'highlight' | 'outline' {
    if (status === 'paid') return 'success';
    if (status === 'created') return 'warning';
    if (status === 'failed' || status === 'cancelled' || status === 'expired') return 'highlight';
    return 'outline';
}

function callableMessage(error: unknown): string {
    const err = error as { code?: string; message?: string };
    switch (err.code) {
        case 'functions/not-found':
            return 'The payment service is not deployed yet (createCustomPayment).';
        case 'functions/permission-denied':
            return 'Only an admin can collect payments.';
        case 'functions/unauthenticated':
            return 'Your session expired. Please sign in again.';
        case 'functions/failed-precondition':
            return 'Razorpay is not configured on the server yet.';
        case 'functions/invalid-argument':
            return err.message?.replace(/^Firebase: /, '') || 'Check the amount and details.';
        default:
            return 'Could not create the payment. Please try again.';
    }
}

const CustomPayment: React.FC = () => {
    usePageMeta('Collect Payment — Admin Console', 'Create a Razorpay payment for a counter sale.', {
        noindex: true,
    });

    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('Counter sale');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');

    const [creating, setCreating] = useState<CustomPaymentMode | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [result, setResult] = useState<
        (CreateCustomPaymentResponse & { description: string }) | null
    >(null);
    const [copied, setCopied] = useState(false);

    const [records, setRecords] = useState<CustomPaymentRecord[]>([]);
    const [recordsLoading, setRecordsLoading] = useState(true);
    const [recordsError, setRecordsError] = useState(false);

    useEffect(() => {
        const paymentsQuery = query(
            collection(fireDB, 'customPayments'),
            orderBy('createdAt', 'desc'),
            limit(25),
        );

        return onSnapshot(
            paymentsQuery,
            snapshot => {
                setRecords(
                    snapshot.docs.map(docSnap => ({
                        id: docSnap.id,
                        ...(docSnap.data() as Omit<CustomPaymentRecord, 'id'>),
                    })),
                );
                setRecordsLoading(false);
                setRecordsError(false);
            },
            () => {
                setRecords([]);
                setRecordsLoading(false);
                setRecordsError(true);
            },
        );
    }, []);

    const amountValue = Number(amount);
    const amountValid =
        amount.trim() !== '' &&
        Number.isFinite(amountValue) &&
        amountValue >= MIN_AMOUNT &&
        amountValue <= MAX_AMOUNT;

    const totalLabel = useMemo(
        () =>
            amountValid
                ? `₹${amountValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
                : '—',
        [amountValid, amountValue],
    );

    const createPayment = async (mode: CustomPaymentMode) => {
        if (!amountValid || creating) {
            setFormError(`Enter an amount between ₹${MIN_AMOUNT} and ₹${MAX_AMOUNT}.`);
            return;
        }

        setCreating(mode);
        setFormError(null);
        setCopied(false);

        const cleanDescription = description.trim() || 'Counter sale';

        try {
            const fn = httpsCallable<CreateCustomPaymentRequest, CreateCustomPaymentResponse>(
                getFunctions(),
                'createCustomPayment',
            );

            const { data } = await fn({
                amount: amountValue,
                mode,
                description: cleanDescription,
                customerName: customerName.trim() || undefined,
                customerPhone: customerPhone.trim() || undefined,
                customerEmail: customerEmail.trim() || undefined,
            });

            setResult({ ...data, description: cleanDescription });

            if (mode === 'checkout') {
                await loadRazorpaySDK();
                if (!window.Razorpay || !data.orderId) {
                    throw new Error('Razorpay checkout could not be loaded.');
                }

                const rzp = new window.Razorpay({
                    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                    amount: data.amount,
                    currency: data.currency,
                    name: STORE_NAME,
                    description: cleanDescription,
                    order_id: data.orderId,
                    prefill: {
                        name: customerName.trim(),
                        contact: customerPhone.trim(),
                        email: customerEmail.trim(),
                    },
                    notes: { customPaymentId: data.id },
                    theme: { color: '#3b4a8c' },
                    modal: {
                        ondismiss: () => toast('Checkout closed before payment.', { icon: 'ℹ️' }),
                    },
                    handler: () => {
                        toast.success('Payment received — recording it now.');
                    },
                });

                rzp.on('payment.failed', (payload: PaymentFailedPayload) => {
                    toast.error(payload.error?.description || 'Payment failed.');
                });
                rzp.open();
            } else {
                toast.success('Payment link ready');
            }
        } catch (error) {
            const message = callableMessage(error);
            setFormError(message);
            toast.error(message);
        } finally {
            setCreating(null);
        }
    };

    const copyLink = async () => {
        if (!result?.shortUrl) return;
        try {
            await navigator.clipboard.writeText(result.shortUrl);
            setCopied(true);
            toast.success('Link copied');
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error('Could not copy the link');
        }
    };

    const whatsappHref = (() => {
        if (!result?.shortUrl) return null;
        const phone = customerPhone.replace(/[^0-9]/g, '');
        const text = encodeURIComponent(
            `${STORE_NAME} — ${result.description}: ₹${result.amount / 100} ${result.shortUrl}`,
        );
        return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
    })();

    return (
        <Layout>
            <div className="admin-surface mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <Link
                    to="/dashboard"
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-content-muted transition-colors hover:text-content-strong"
                >
                    <FiChevronLeft aria-hidden />
                    Back to dashboard
                </Link>

                <header className="mb-6">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                        Collect Payment
                    </h1>
                    <p className="mt-1 max-w-2xl text-sm text-content-muted">
                        Charge a walk-in customer any amount. Send them a secure Razorpay link, or
                        take the card payment on this device.
                    </p>
                </header>

                <Card className="p-5 sm:p-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <FieldLabel htmlFor="custom-amount">Amount (₹)</FieldLabel>
                            <Input
                                id="custom-amount"
                                type="number"
                                inputMode="decimal"
                                min={MIN_AMOUNT}
                                max={MAX_AMOUNT}
                                step="1"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="0"
                                aria-invalid={Boolean(formError) && !amountValid}
                                className="font-mono text-lg"
                            />
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {QUICK_AMOUNTS.map(quick => (
                                    <button
                                        key={quick}
                                        type="button"
                                        onClick={() => setAmount(String(quick))}
                                        className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-content transition-colors hover:border-accent hover:text-accent"
                                    >
                                        ₹{quick.toLocaleString('en-IN')}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <FieldLabel htmlFor="custom-description">Description</FieldLabel>
                            <Input
                                id="custom-description"
                                type="text"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Counter sale"
                                maxLength={190}
                            />
                            <p className="mt-2 text-xs text-content-muted">
                                Appears on the customer’s payment page and receipt.
                            </p>
                        </div>

                        <div>
                            <FieldLabel htmlFor="custom-name">Customer name (optional)</FieldLabel>
                            <Input
                                id="custom-name"
                                type="text"
                                value={customerName}
                                onChange={e => setCustomerName(e.target.value)}
                                placeholder="Walk-in customer"
                                autoComplete="name"
                            />
                        </div>

                        <div>
                            <FieldLabel htmlFor="custom-phone">Phone (optional)</FieldLabel>
                            <Input
                                id="custom-phone"
                                type="tel"
                                value={customerPhone}
                                onChange={e => setCustomerPhone(e.target.value)}
                                placeholder="+91…"
                                autoComplete="tel"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <FieldLabel htmlFor="custom-email">Email (optional)</FieldLabel>
                            <Input
                                id="custom-email"
                                type="email"
                                value={customerEmail}
                                onChange={e => setCustomerEmail(e.target.value)}
                                placeholder="customer@example.com"
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    {formError && (
                        <p role="alert" className="mt-4 text-sm font-medium text-red-600 dark:text-red-400">
                            {formError}
                        </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-content-muted">
                            Charging{' '}
                            <span className="font-mono text-base font-semibold text-content-strong">
                                {totalLabel}
                            </span>
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button
                                variant="secondary"
                                onClick={() => void createPayment('link')}
                                loading={creating === 'link'}
                                disabled={creating !== null}
                            >
                                <FaExternalLinkAlt aria-hidden />
                                <span>Create payment link</span>
                            </Button>
                            <Button
                                onClick={() => void createPayment('checkout')}
                                loading={creating === 'checkout'}
                                disabled={creating !== null}
                            >
                                <FaPlusCircle aria-hidden />
                                <span>Charge on this device</span>
                            </Button>
                        </div>
                    </div>

                    {result && (
                        <div className="mt-5 rounded-xl border border-line bg-surface-alt p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="flex items-center gap-2 text-sm font-semibold text-content-strong">
                                    <FaCheckCircle className="text-green-600 dark:text-green-400" aria-hidden />
                                    {result.mode === 'link'
                                        ? 'Payment link created'
                                        : 'Checkout opened on this device'}
                                </p>
                                <Badge variant={statusVariant(result.status)}>
                                    ₹{(result.amount / 100).toLocaleString('en-IN')}
                                </Badge>
                            </div>

                            {result.shortUrl ? (
                                <>
                                    <p className="mt-2 break-all font-mono text-xs text-content">
                                        {result.shortUrl}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <Button variant="secondary" size="sm" onClick={() => void copyLink()}>
                                            <FaCopy aria-hidden />
                                            <span>{copied ? 'Copied' : 'Copy link'}</span>
                                        </Button>
                                        <a href={result.shortUrl} target="_blank" rel="noopener noreferrer">
                                            <Button variant="secondary" size="sm">
                                                <FaExternalLinkAlt aria-hidden />
                                                <span>Open</span>
                                            </Button>
                                        </a>
                                        {whatsappHref && (
                                            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                                                <Button variant="secondary" size="sm">
                                                    <FaWhatsapp aria-hidden />
                                                    <span>Send on WhatsApp</span>
                                                </Button>
                                            </a>
                                        )}
                                    </div>
                                    <p className="mt-2 text-xs text-content-muted">
                                        The link works once. Status updates automatically after payment.
                                    </p>
                                </>
                            ) : (
                                <p className="mt-2 text-xs text-content-muted">
                                    Finish the payment in the Razorpay window. This list updates as
                                    soon as the payment is confirmed.
                                </p>
                            )}
                        </div>
                    )}
                </Card>

                <section className="mt-8">
                    <div className="mb-3 flex items-baseline justify-between">
                        <h2 className="font-display text-lg font-semibold text-content-strong">
                            Recent custom payments
                        </h2>
                        <span className="text-xs text-content-muted">Live</span>
                    </div>

                    {recordsError ? (
                        <Card className="p-5 text-sm text-content-muted">
                            Could not read payment records. Check the Firestore rules for
                            <code className="mx-1 font-mono">customPayments</code>.
                        </Card>
                    ) : recordsLoading ? (
                        <Card className="p-5 text-sm text-content-muted">Loading payments…</Card>
                    ) : records.length === 0 ? (
                        <Card className="p-5 text-sm text-content-muted">
                            No custom payments yet.
                        </Card>
                    ) : (
                        <div className="table-region rounded-xl border border-line bg-surface-raised">
                            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                                <thead className="border-b border-line bg-surface-alt text-xs font-semibold uppercase tracking-wider text-content-muted">
                                    <tr>
                                        <th className="px-4 py-3">Created</th>
                                        <th className="px-4 py-3">Description</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Mode</th>
                                        <th className="px-4 py-3 text-right">Amount</th>
                                        <th className="px-4 py-3 text-center">Status</th>
                                        <th className="px-4 py-3">Payment link</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {records.map(record => {
                                        const created = toDate(record.createdAt);
                                        return (
                                            <tr key={record.id}>
                                                <td className="whitespace-nowrap px-4 py-3 text-xs text-content">
                                                    {created
                                                        ? created.toLocaleString('en-IN', {
                                                              day: 'numeric',
                                                              month: 'short',
                                                              hour: 'numeric',
                                                              minute: '2-digit',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-content-strong">
                                                    {record.description || 'Counter sale'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-content">
                                                    {record.customer?.name ||
                                                        record.customer?.contact ||
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs capitalize text-content">
                                                    {record.mode}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono font-semibold text-content-strong">
                                                    ₹
                                                    {(record.amount ?? record.amountPaise / 100).toLocaleString(
                                                        'en-IN',
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <Badge variant={statusVariant(record.status)}>
                                                        {record.status.toUpperCase()}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {record.shortUrl ? (
                                                        <a
                                                            href={record.shortUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={
                                                                'Open payment link for ' +
                                                                (record.description || 'counter sale')
                                                            }
                                                            className="text-xs font-semibold text-accent hover:underline"
                                                        >
                                                            Open
                                                        </a>
                                                    ) : (
                                                        <span className="text-xs text-content-muted">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </Layout>
    );
};

export default CustomPayment;