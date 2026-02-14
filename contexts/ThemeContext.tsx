
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';

export const themes: Record<string, Record<string, string>> = {
    mustard: {
      '--primary': '#D97706',       // Amber-600
      '--primary-hover': '#B45309',  // Amber-700
      '--primary-light': '#FFFBEB',  // Amber-50
      '--primary-text': '#ffffff',
      '--primary-text-alt': '#92400E', // Amber-800
    },
    emerald: {
      '--primary': '#16a34a',
      '--primary-hover': '#15803d',
      '--primary-light': '#ecfdf5',
      '--primary-text': '#ffffff',
      '--primary-text-alt': '#166534',
    },
    ocean: {
      '--primary': '#0ea5e9',
      '--primary-hover': '#0284c7',
      '--primary-light': '#f0f9ff',
      '--primary-text': '#ffffff',
      '--primary-text-alt': '#0369a1',
    },
    ruby: {
      '--primary': '#e11d48',
      '--primary-hover': '#be123c',
      '--primary-light': '#fff1f2',
      '--primary-text': '#ffffff',
      '--primary-text-alt': '#9f1239',
    },
    amethyst: {
      '--primary': '#9333ea',
      '--primary-hover': '#7e22ce',
      '--primary-light': '#faf5ff',
      '--primary-text': '#ffffff',
      '--primary-text-alt': '#7e22ce',
    }
};

export const themeDisplayNames: Record<string, string> = {
  mustard: 'Mostarda',
  emerald: 'Esmeralda',
  ocean: 'Oceano',
  ruby: 'Rubi',
  amethyst: 'Ametista'
};

interface ThemeContextType {
    theme: string;
    setTheme: (themeName: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setThemeState] = useState('mustard');

    useEffect(() => {
        const savedTheme = localStorage.getItem('myteam-theme') || 'mustard';
        // Apply theme on initial load
        if (themes[savedTheme as keyof typeof themes]) {
            const themeColors = themes[savedTheme as keyof typeof themes];
            Object.keys(themeColors).forEach(key => {
                document.documentElement.style.setProperty(key, themeColors[key as keyof typeof themeColors]);
            });
            setThemeState(savedTheme);
        }
    }, []);

    const setTheme = (themeName: string) => {
        if (themes[themeName as keyof typeof themes]) {
            const themeColors = themes[themeName as keyof typeof themes];
            Object.keys(themeColors).forEach(key => {
                document.documentElement.style.setProperty(key, themeColors[key as keyof typeof themeColors]);
            });
            localStorage.setItem('myteam-theme', themeName);
            setThemeState(themeName);
        }
    };
    
    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
