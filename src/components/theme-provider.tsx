"use client";

import * as React from "react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useReducedMotion as useSystemReducedMotion } from "framer-motion";

type Theme = "dark" | "light" | "system";
const reducedMotionCookieKey = "merlins-crystal-ball-reduced-motion";
const reducedMotionChangeEvent = "merlins-crystal-ball-motion-preference-change";

function getReducedMotionSnapshot() {
  if (typeof document === "undefined") return false;

  const preferenceCookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${reducedMotionCookieKey}=`));

  return preferenceCookie?.split("=")[1] === "true";
}

function subscribeToReducedMotionPreference(onChange: () => void) {
  window.addEventListener(reducedMotionChangeEvent, onChange);
  return () => window.removeEventListener(reducedMotionChangeEvent, onChange);
}

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  actualTheme: "dark" | "light";
  reduceMotion: boolean;
  setReduceMotion: (reduceMotion: boolean) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
  actualTheme: "light",
  reduceMotion: false,
  setReduceMotion: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

function getInitialTheme(storageKey: string, defaultTheme: Theme): Theme {
  if (typeof window === "undefined") return defaultTheme;

  const cookies = document.cookie.split("; ");
  const themeCookie = cookies.find((row) => row.startsWith(`${storageKey}=`));
  const savedTheme = themeCookie?.split("=")[1] as Theme | undefined;

  if (savedTheme && ["dark", "light", "system"].includes(savedTheme)) {
    return savedTheme;
  }

  return defaultTheme;
}

function getSystemTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "merlins-crystal-ball-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme(storageKey, defaultTheme));
  const [systemTheme, setSystemTheme] = useState<"dark" | "light">(getSystemTheme);
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotionPreference,
    getReducedMotionSnapshot,
    () => false,
  );

  const actualTheme = useMemo(() => {
    return theme === "system" ? systemTheme : (theme as "dark" | "light");
  }, [theme, systemTheme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(actualTheme);

    // Save to cookie
    document.cookie = `${storageKey}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
  }, [actualTheme, theme, storageKey]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const setReduceMotion = (value: boolean) => {
    document.cookie = `${reducedMotionCookieKey}=${value}; path=/; max-age=31536000; SameSite=Lax`;
    window.dispatchEvent(new Event(reducedMotionChangeEvent));
  };

  const value = {
    theme,
    setTheme,
    actualTheme,
    reduceMotion,
    setReduceMotion,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};

export function useReducedMotionPreference() {
  const { reduceMotion } = useTheme();
  const systemPrefersReducedMotion = useSystemReducedMotion();

  return reduceMotion || Boolean(systemPrefersReducedMotion);
}
