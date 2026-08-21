import { createContext } from "react";
import { type MyContextType } from "@/types/type.ts";

const defaultState: MyContextType = {
    mode: "light",
    toggleMode: () => {},
    products: [],
    productsLoading: true,
    productsError: null,
    loadProducts: async () => {},
};

const MyContext = createContext<MyContextType>(defaultState);
export default MyContext;
