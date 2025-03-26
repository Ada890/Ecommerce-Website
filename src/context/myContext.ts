import { createContext } from "react";
import { StateValue } from "../types/type.ts";

const defaultState: StateValue = {
    name: "Default Name",
    class: "Default Class",
};

const MyContext = createContext<StateValue>(defaultState);
export default MyContext;
