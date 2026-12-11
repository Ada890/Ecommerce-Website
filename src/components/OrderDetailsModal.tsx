import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext';
import type { OrderDetailsModalProps, OrderStatus } from '@/types/type';
import DummyProduct from '@assets/DummyProduct.png';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { normalizeOrder } from '@/utility/normalizeOrder';

function statusBadgeVariant(status: OrderStatus): 'success' | 'warning' | 'highlight' {
    if (status === 'paid') return 'success';
    if (status === 'pending') return 'warning';
    return 'highlight';
}

function statusLabel(status: OrderStatus): string {
    if (status === 'paid') return 'PAID';
    if (status === 'pending') return 'PENDING';
    return 'FAILED';
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ order, customerName, onClose }) => {
    const { products } = useContext(MyContext);
    const norm = normalizeOrder(order);

    const displayCustomer = customerName || norm.customerName;
    const formattedDate = norm.placedAtDate
        ? norm.placedAtDate.toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          })
        : 'Pending timestamp';

    return (
        <Modal
            open={true}
            onClose={onClose}
            title="Order Details"
            subtitle={`Order #${norm.id} · ${formattedDate}`}
            maxWidthClass="max-w-xl"
            className="admin-surface"
            footer={
                <Button variant="secondary" size="sm" onClick={onClose}>
                    Close
                </Button>
            }
        >
            <div className="space-y-5 text-sm">
                {/* Summary Strip */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface-alt p-4 sm:grid-cols-3">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-content-muted">Status</p>
                        <div className="mt-1">
                            <Badge variant={statusBadgeVariant(norm.status)}>{statusLabel(norm.status)}</Badge>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-content-muted">Total Amount</p>
                        <p className="mt-1 font-mono text-base font-bold text-content-strong">
                            ₹{norm.amountRupees.toLocaleString('en-IN')}
                        </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs font-medium uppercase tracking-wider text-content-muted">Payment ID</p>
                        <p className="mt-1 truncate font-mono text-xs text-content-strong">
                            {norm.paymentId ?? 'N/A'}
                        </p>
                        {norm.paymentMethod && (
                            <p className="text-xs uppercase text-content-muted">via {norm.paymentMethod}</p>
                        )}
                    </div>
                </div>

                {/* Failure error banner if payment failed */}
                {norm.status === 'failed' && norm.errorDescription && (
                    <div className="rounded-xl border border-red-300 bg-red-50/90 px-4 py-3 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-200">
                        <p className="font-semibold">Payment Declined</p>
                        <p className="mt-0.5">{norm.errorDescription}</p>
                    </div>
                )}

                {/* Customer & Shipping Details */}
                {(displayCustomer || norm.customerPhone || norm.customerEmail || norm.shipping) && (
                    <div className="rounded-xl border border-line bg-surface p-4">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                            Customer &amp; Delivery
                        </h2>
                        <div className="mt-2 space-y-1 text-sm text-content">
                            {displayCustomer && (
                                <p className="font-semibold text-content-strong">{displayCustomer}</p>
                            )}
                            {norm.shipping?.address && (
                                <p className="text-content">
                                    {norm.shipping.address}
                                    {norm.shipping.pincode ? ` — ${norm.shipping.pincode}` : ''}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-content-muted">
                                {norm.customerPhone && <span>Phone: {norm.customerPhone}</span>}
                                {norm.customerEmail && <span>Email: {norm.customerEmail}</span>}
                            </div>
                        </div>
                    </div>
                )}

                {/* Ordered Items */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                            Items ({norm.totalItemsCount})
                        </h2>
                    </div>

                    {norm.items.length === 0 ? (
                        <p className="rounded-xl border border-line bg-surface p-4 text-sm text-content-muted">
                            No line-item snapshot recorded for this order.
                        </p>
                    ) : (
                        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                            {norm.items.map(({ productId, quantity, size, type }) => {
                                const product = products.find(p => p.id === productId);
                                const itemKey = `${productId}-${size ?? 'default'}-${type ?? 'default'}`;

                                if (!product) {
                                    return (
                                        <li
                                            key={itemKey}
                                            className="flex items-center justify-between px-4 py-3 text-sm text-content-muted"
                                        >
                                            <span>
                                                Product <code className="font-mono text-xs">{productId}</code> (removed)
                                                {size ? ` · Size: ${size}` : ''}
                                                {type ? ` · Type: ${type}` : ''}
                                            </span>
                                            <span className="font-mono font-semibold text-content-strong">
                                                × {quantity}
                                            </span>
                                        </li>
                                    );
                                }

                                return (
                                    <li key={itemKey}>
                                        <Link
                                            to={`/productInfo/${product.id}`}
                                            state={{ product }}
                                            onClick={onClose}
                                            className="flex items-center gap-3.5 px-4 py-3 transition-colors hover:bg-surface-alt"
                                        >
                                            <img
                                                src={product.imageUrl[0] || DummyProduct}
                                                alt={product.title}
                                                className="h-12 w-12 shrink-0 rounded-lg border border-line bg-khadi-100 object-cover dark:bg-charcoal-900"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-content-strong">
                                                    {product.title}
                                                </p>
                                                <p className="mt-0.5 text-xs text-content-muted">
                                                    Qty: {quantity}
                                                    {size ? ` · Size: ${size}` : ''}
                                                    {type ? ` · Type: ${type}` : ''}
                                                </p>
                                            </div>
                                            <div className="text-right font-mono text-sm font-semibold text-content-strong">
                                                ₹{(product.price * quantity).toLocaleString('en-IN')}
                                            </div>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default OrderDetailsModal;