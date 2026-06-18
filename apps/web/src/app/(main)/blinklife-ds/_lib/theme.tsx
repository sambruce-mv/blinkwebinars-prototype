'use client';
import { createContext, useContext, useState, type ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark';

interface DsThemeValue {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (m: ThemeMode) => void;
}

const DsThemeContext = createContext<DsThemeValue>({
  mode: 'light',
  isDark: false,
  setMode: () => {},
});

export function DsThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  return (
    <DsThemeContext.Provider value={{ mode, isDark: mode === 'dark', setMode }}>
      {children}
    </DsThemeContext.Provider>
  );
}

export function useDsTheme() {
  return useContext(DsThemeContext);
}
