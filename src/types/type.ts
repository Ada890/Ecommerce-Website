import type { IconType } from 'react-icons';
import type { FieldValue, Timestamp } from 'firebase/firestore';
import type { ReactNode } from 'react';

export const THEME_MODES = ['light', 'dark'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SHOW_ON_OPTIONS = ['always', 'mobile', 'desktop'] as const;
export type ShowOn = (typeof SHOW_ON_OPTIONS)[number];

export const UNITS = ['meter', 'feet', 'inch', 'gram', 'piece'] as const;
export type Unit = (typeof UNITS)[number];

export const ORDER_STATUSES = ['paid', 'pending', 'failed'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ADMIN_TABS = ['Products', 'Users', 'Orders'] as const;
export type AdminTab = (typeof ADMIN_TABS)[number];

export interface StoredUser {
    uid: string;
    email?: string | null;
    name?: string | null;
    role?: UserRole;
    mode?: ThemeMode;
}

/** One entry in a user's persisted recent-views list (localStorage). */
export interface RecentViewEntry {
    id: string;
    /** Title snapshot at view time, used to name the item if it is later deleted. */
    title?: string;
    viewedAt: number;
}

export interface AuthContextType {
    user: StoredUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
}

export interface MyContextType {
    mode: ThemeMode;
    toggleMode: () => void;
    products: Product[];
    productsLoading: boolean;
    productsError: string | null;
    loadProducts: () => Promise<void>;
}

export interface LayoutProps {
    children: ReactNode;
    showOn?: ShowOn;
}

export interface SizeOption {
    primary: string;
    secondary?: string;
    value?: number;
    unit?: Unit;
}

export interface OptionSet {
    sizes: SizeOption[];
    types?: string[];
}

export type ProductOptions = Record<string, OptionSet>;

export interface ProductOptionsPayload {
    category: string;
    availableSizes: string[];
    availableTypes?: string[];
}

export interface Product {
    id?: string;
    title: string;
    description: string;
    tags: string[];
    price: number;
    category: string;
    subCategories?: string[];
    imageUrl: string[];
    time: FieldValue | Timestamp | string;
    date: string;
    outOfStock: boolean;
    comingSoon: boolean;
    options?: ProductOptionsPayload;
}

export type ProductStatusField = Extract<keyof Product, 'outOfStock' | 'comingSoon'>;

export interface ProductStatusProps {
    outOfStock: boolean;
    comingSoon: boolean;
    onToggle: (field: ProductStatusField, value: boolean) => void;
}

export interface Showcase {
    icon: string;
    label: string;
    category: string;
    subCategory?: string;
    iconComponent?: IconType;
}

export interface ShowcaseCardProps {
    title: string;
    items: Showcase[];
    previewCount?: number;
    className?: string;
}

export interface TestimonialItem {
    icon: IconType;
    title: string;
    description: string;
}

export interface QuickLink {
    label: string;
    to: string;
}

export interface User {
    id: string;
    uid?: string;
    name: string;
    email: string;
    address?: string;
    pincode?: string;
    phone: string;
    role: UserRole;
}

export interface NewUser {
    name: string;
    uid: string;
    email: string | null;
    phone: string;
    role: UserRole;
    time: FieldValue;
    cart: CartEntry[];
    wishlist: string[];
}

export interface ProtectedRouteProps {
    allowedRoles: readonly UserRole[];
}

export interface DashboardTabProps {
    setTotalUsers: (count: number) => void;
    setTotalSales: (total: number) => void;
}

export interface Category {
    name: string;
    subCategories: string[];
}

export interface TagInputProps {
    tags: string[];
    onAdd: (tag: string) => void;
    onRemove: (index: number) => void;
    placeholder?: string;
    label?: string;
}

export interface ImageListInputProps {
    images: string[];
    onAdd: (downloadUrl: string) => void;
    onRemove: (idx: number) => void;
    folder?: string;
    label?: string;
}

export interface CategorySelectorProps {
    categories: Category[];
    selectedCategory: string;
    selectedSubCategory: string | null;
    onCategoryChange: (category: string) => void;
    onSubCategoryChange: (subCategory: string) => void;
}

export interface ProductCardProps {
    product: Product;
}

export interface Section {
    title: string;
    tag: string;
}

export interface CartEntry {
    productId: string;
    quantity: number;
    size?: string;
    type?: string;
}

export type EnrichedCartItem = Omit<CartEntry, 'productId'> & {
    product: Product;
};

export interface ShippingInfo {
    name: string;
    address: string;
    pincode: string;
    mobile: string;
}

export interface CoreValue {
    id: string;
    icon: IconType;
    title: string;
    description: string;
    colorClass: string;
}

export interface TeamMember {
    id: string;
    name: string;
    role: string;
    imgUrl: string;
}

export interface TnCSection {
    id: string;
    title: string;
    icon: IconType;
    content: string[];
    color: string;
}

export interface CreateOrderRequest {
    amount: number;
    userId: string;
    cartTotalItems: number;
    cartSnapshot: CartEntry[];
    shipping: ShippingInfo;
}

export interface CreateOrderResponse {
    orderId: string;
    receipt: string;
    amount: number;
    currency: string;
    status: string;
    attempts: number;
    notes: Record<string, string>;
    createdAt: number;
}

export interface RazorpayError {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: Record<string, unknown>;
}

export interface PaymentFailedPayload {
    error: RazorpayError;
}

export interface OptionSelectorProps {
    category: string;
    optionSet: OptionSet;
    initialSelectedSizes?: string[];
    initialSelectedTypes?: string[];
    onChange: (opts: ProductOptionsPayload) => void;
}

export interface PaymentInfo {
    paymentId: string | null;
    method: string | null;
    amount: number | null;
    email: string | null;
    contact: string | null;
    error: RazorpayError | Record<string, unknown> | null;
}

export interface RazorpayOrderNotes {
    userId?: string;
    cartTotalItems?: string | number;
    cartSnapshot?: string;
}

export interface RazorpayOrder {
    id?: string;
    orderId?: string;
    status?: OrderStatus;
    cartTotalItems?: string | number;
    cartSnapshot?: string | CartEntry[];
    notes?: RazorpayOrderNotes;
    amount?: number;
    createdAt?: number;
}

export interface FirestoreTimestampLike {
    seconds: number;
    nanoseconds?: number;
}

/* -------------------------------------------------------------------------- */
/* Admin custom payments — Razorpay payment links and counter charges          */
/* -------------------------------------------------------------------------- */

export type CustomPaymentMode = 'link' | 'checkout';

export interface CreateCustomPaymentRequest {
    /** Amount in rupees. */
    amount: number;
    mode: CustomPaymentMode;
    description?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
}

export interface CreateCustomPaymentResponse {
    id: string;
    mode: CustomPaymentMode;
    /** Amount in paise. */
    amount: number;
    currency: string;
    status: string;
    shortUrl?: string;
    paymentLinkId?: string;
    orderId?: string;
}

export interface CustomPaymentRecord {
    id: string;
    amountPaise: number;
    amount: number;
    currency: string;
    mode: CustomPaymentMode;
    description: string;
    status: string;
    shortUrl?: string;
    paymentLinkId?: string;
    razorpayOrderId?: string;
    paymentLinkStatus?: string;
    createdBy?: string;
    createdByEmail?: string | null;
    customer?: { name?: string; contact?: string; email?: string };
    paymentInfo?: Partial<PaymentInfo>;
    createdAt?: Timestamp | FirestoreTimestampLike | null;
    paidAt?: Timestamp | FirestoreTimestampLike | null;
}

export interface RazorpayCheckout {
    open: () => void;
    on: (event: string, callback: (payload: PaymentFailedPayload) => void) => void;
}


export interface Order {
    userId?: string | null;
    status?: OrderStatus;
    amount?: number;
    cart?: CartEntry[];
    cartTotalItems?: number;
    shipping?: Partial<ShippingInfo> | null;
    razorpayOrder?: RazorpayOrder;
    paymentInfo?: Partial<PaymentInfo>;
    placedAt?: Timestamp | FirestoreTimestampLike | null;
    createdAt?: Timestamp | FirestoreTimestampLike | null;
    paidAt?: Timestamp | FirestoreTimestampLike | null;
    updatedByWebhook?: boolean;
}

export interface OrderWithId extends Order {
    id: string;
}

export interface NormalizedOrder {
    id: string;
    userId: string | null;
    status: OrderStatus;
    amountPaise: number;
    amountRupees: number;
    items: CartEntry[];
    totalItemsCount: number;
    paymentId: string | null;
    paymentMethod: string | null;
    customerName: string | null;
    customerEmail: string | null;
    customerPhone: string | null;
    shipping: ShippingInfo | null;
    errorDescription: string | null;
    placedAtDate: Date | null;
    placedAtMs: number;
    raw: OrderWithId;
}

export interface OrderDetailsModalProps {
    order: OrderWithId;
    customerName?: string;
    onClose: () => void;
}