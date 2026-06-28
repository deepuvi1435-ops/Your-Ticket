import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { colors } from '../theme/colors';

type ThemeContextType = {
    isDarkMode: boolean;
    toggleTheme: () => void;
    theme: typeof colors;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const systemScheme = useColorScheme();
    const [isDarkMode, setIsDarkMode] = useState(systemScheme === 'dark');

    const toggleTheme = () => {
        setIsDarkMode(prev => !prev);
    };

    const theme = {
        ...colors,
        // Add specific dark mode overrides here if needed, 
        // for now just passing base colors as I don't have a full dark palette defined in colors.ts yet.
        // But the toggle state is now global.
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
