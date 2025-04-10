import React, { useState } from 'react';
import MyContext from './myContext.ts';
import { MyStateProps } from "../types/type.ts";

const MyState: React.FC<MyStateProps> = ({ children }) => {
    const [mode, setMode] = useState<string>('light');
    const [loading, setLoading] = useState<boolean>(false);

    const toggleMode = () => {
        setMode((prevMode) => {
            const newMode = prevMode === 'light' ? 'dark' : 'light';
            document.body.style.backgroundColor = newMode === 'dark' ? 'rgb(17, 24, 39)' : 'white';
            return newMode;
        });
    };

    return (
        <MyContext.Provider value={{ mode, toggleMode, loading, setLoading }}>
            {children}
        </MyContext.Provider>
    );
};

export default MyState;
