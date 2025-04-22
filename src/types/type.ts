import React, {ReactNode} from "react";
import {products} from "../constants.ts";
import { IconType } from 'react-icons';

export interface StateValue {
    mode: string;
    toggleMode: () => void
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface MyStateProps {
    children: ReactNode;
}

export interface Product {
    id: number;
    title: string;
    description: string;
    tags: string[];
    price: number;
    imageUrl?: string[];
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
    id: number;
    name: string;
    address: string;
    pincode: string;
    phone: string;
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