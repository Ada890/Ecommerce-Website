import {ReactNode} from "react";

export interface StateValue {
    mode: string;
    toggleMode: () => void;
}

export interface MyStateProps {
    children: ReactNode;
}