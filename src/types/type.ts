import { IconType } from 'react-icons';
import { FieldValue } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import {ReactNode} from "react";

export type ThemeMode = 'light' | 'dark';

export type UserRole = 'user' | 'admin';

export interface AuthContextType {
    user: StoredUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
}

export interface MyContextType {
    mode: ThemeMode;
    toggleMode: () => void
    products: Product[];
    productsLoading: boolean;
    productsError: string | null;
    loadProducts: () => Promise<void>;
}

export type ShowOn = 'always' | 'mobile' | 'desktop';

export interface LayoutProps {
    children: ReactNode;
    showOn?: ShowOn;
}

export type Unit = 'meter' | 'feet' | 'inch' | 'gram' | 'piece'

export interface SizeOption {
    primary: string
    secondary?: string
    value?: number
    unit?: Unit
}

export interface OptionSet {
    sizes: SizeOption[]
    types?: string[]
}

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
    time: FieldValue | string;
    date: string;
    outOfStock: boolean;
    comingSoon: boolean;
    options?: ProductOptionsPayload;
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
    name: string;
    email: string;
    address: string;
    pincode: string;
    phone: string;
    role: string;
}

export interface NewUser {
    name: string;
    uid: string;
    email: string | null;
    phone: string;
    role: string;
    time: FieldValue;
    cart: string[];
    wishlist: string[];
}

export interface ProductStatusProps {
    outOfStock: boolean;
    comingSoon: boolean;
    onToggle: (field: 'outOfStock' | 'comingSoon', value: boolean) => void;
}

export interface ProtectedRouteProps {
    allowedRoles: string[];
}

export interface DashboardTabProps {
    setTotalProducts: (count: number) => void;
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

export interface ProductCardProps { product: Product; }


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

export interface EnrichedCartItem {
    product: Product;
    quantity: number;
    size?: string;
    type?: string;
}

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

export type CreateOrderResponse = {
    orderId: string;
    receipt: string;
    amount: number;
    currency: string;
    status: string;
    attempts: number;
    notes: Record<string, string>;
    createdAt: number;
};


export type OrderDetailsModalProps = {
    order: Order;
    onClose(): void;
};


interface RazorpayError {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
    metadata: Record<string, unknown>;
}

export interface PaymentFailedPayload {
    error: RazorpayError;
}

export interface StoredUser {
    uid: string;
    email?: string | null;
    name?: string | null;
    role?: UserRole;
    mode?: ThemeMode;
}


export interface Selection {
    type?: string
    size?: string
}

export interface OptionSelectorProps {
    category: string;
    optionSet: OptionSet;
    initialSelectedSizes?: string[];
    initialSelectedTypes?: string[];
    onChange: (opts: ProductOptionsPayload) => void;
}

export type ProductOptions = Record<string, OptionSet>

export interface PaymentInfo {
    paymentId: string | null;
    method:    string | null;
    amount:    number | null;
    email:     string | null;
    contact:   string | null;
    error:     Record<string, unknown> | null;
}

export interface RazorpayOrder {
    id:     string;
    status: 'paid' | 'failed';
    cartTotalItems?: string;
    cartSnapshot?: string;
    amount: number;
}

export interface Order {
    userId:           string | null;
    cartTotalItems:   number;
    razorpayOrder:    RazorpayOrder;
    paymentInfo:      PaymentInfo;
    placedAt:         Timestamp;
    updatedByWebhook: boolean;
}

export interface OrderWithId extends Order {
    id: string;
}



