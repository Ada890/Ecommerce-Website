import {ReactNode} from "react";
import {products} from "../constants.ts";
import { IconType } from 'react-icons';
import { FieldValue } from 'firebase/firestore';


export interface StateValue {
    mode: string;
    toggleMode: () => void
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
    imageUrl: string[];
    time: FieldValue;
    date: string;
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