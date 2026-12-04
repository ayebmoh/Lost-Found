// context/ThemeContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme } from 'nativewind';
import { Appearance } from 'react-native';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setThemeExplicit: (t: Theme) => void;
  ready: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  setThemeExplicit: () => {},
  ready: false,
});

export const useTheme = () => useContext(ThemeContext);

const STORAGE_KEY = 'theme';

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      // 1) Load saved theme or fall back to system on first run
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const initial: Theme =
        saved === 'dark' || saved === 'light'
          ? (saved as Theme)
          : (Appearance.getColorScheme() as Theme) || 'light';

      setTheme(initial);
      colorScheme.set(initial); // tell NativeWind
      setReady(true);
    })();
  }, []);

  const setThemeExplicit = async (t: Theme) => {
    setTheme(t);
    colorScheme.set(t); // flip NativeWind's internal scheme
    await AsyncStorage.setItem(STORAGE_KEY, t);
  };

  const toggleTheme = () => setThemeExplicit(theme === 'dark' ? 'light' : 'dark');

  if (!ready) return null; // prevents flash of wrong theme

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setThemeExplicit, ready }}>
      {children}
    </ThemeContext.Provider>
  );
};
