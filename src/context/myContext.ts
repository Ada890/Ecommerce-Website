import { createContext } from "react";
import { MyContextType } from "@/types/type.ts";

const defaultState: MyContextType = {
    mode: "light",
    toggleMode: () => {},
    products: [],
    loadProducts: async () => {},
};

const MyContext = createContext<MyContextType>(defaultState);
export default MyContext;
