import {ReactNode} from "react";
import {products} from "../constants.ts";

export interface StateValue {
    mode: string;
    toggleMode: () => void;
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