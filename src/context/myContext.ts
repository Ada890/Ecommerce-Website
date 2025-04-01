import { createContext } from "react";
import { StateValue } from "../types/type.ts";

const defaultState: StateValue = {
    mode: "light",
    toggleMode: () => {}
};

const MyContext = createContext<StateValue>(defaultState);
export default MyContext;
