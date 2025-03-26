import React, { useState } from 'react';
import MyContext from '../context/myContext';
import { MyStateProps } from "../types/type";

const MyState: React.FC<MyStateProps> = ({ children }) => {
    const [mode, setMode] = useState<string>('light');

    const toggleMode = () => {
        setMode((prevMode) => {
            const newMode = prevMode === 'light' ? 'dark' : 'light';
            document.body.style.backgroundColor = newMode === 'dark' ? 'rgb(17, 24, 39)' : 'white';
            return newMode;
        });
    };

    return (
        <MyContext.Provider value={{ mode, toggleMode }}>
            {children}
        </MyContext.Provider>
    );
};

export default MyState;
