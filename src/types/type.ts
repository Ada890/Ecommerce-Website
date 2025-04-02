import {ReactNode} from "react";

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