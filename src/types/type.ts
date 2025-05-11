import {ReactNode} from "react";
import {products} from "../constants.ts";
import { IconType } from 'react-icons';
import { FieldValue } from 'firebase/firestore';


export interface MyContextType {
    mode: string;
    toggleMode: () => void
    products: Product[];
    loadProducts: () => Promise<void>;
}

export interface MyStateProps {
    children: ReactNode;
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
}

export interface Showcase {
    icon: string;
    label: string;
    category: string;
    subCategory?: string;
}

export interface CartItem {
    product: typeof products[0];
    quantity: number;
}

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: string;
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

export interface newUser {
    name: string;
    uid: string;
    email: string | null;
    phone: string;
    role: string;
    time: FieldValue;
    cart: string[];
    wishlist: string[];
}

export interface Order {
    id: number;
    user: string;
    total: number;
    date: string;
}

export interface ProtectedRouteProps {
    allowedRoles: string[];
}

export interface DashboardTabProps {
    setTotalProducts: (count: number) => void;
    setTotalUsers: (count: number) => void;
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
    onAdd: (url: string) => void;
    onRemove: (index: number) => void;
    placeholder?: string;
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