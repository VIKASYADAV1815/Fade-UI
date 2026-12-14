"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { playSound, setSoundEnabled as setGlobalSound } from "@/lib/sound";
import type { ThemeMode } from "@/lib/tokens";

interface StudioContextValue {
  theme: ThemeMode;
  mounted: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  spotlightOpen: boolean;
  setSpotlightOpen: (open: boolean) => void;
  /** Desktop sidebar, kept here so it stays put across page navigations */
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

const THEME_KEY = "tactile-theme";
const SOUND_KEY = "tactile-sound";

export function StudioProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) as ThemeMode | null;
    const initialTheme: ThemeMode = savedTheme === "dark" ? "dark" : "light";
    setThemeState(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");

    const savedSound = localStorage.getItem(SOUND_KEY);
    const initialSound = savedSound === null ? true : savedSound === "true";
    setSoundEnabledState(initialSound);
    setGlobalSound(initialSound);
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => {
          const next = !prev;
          playSound(next ? "morph" : "tick");
          return next;
        });
      }
      if (e.key === "Escape") {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem(THEME_KEY, next);
    playSound(next === "dark" ? "toggleOff" : "toggleOn");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      setGlobalSound(next);
      localStorage.setItem(SOUND_KEY, String(next));
      if (next) playSound("toggleOn");
      return next;
    });
  }, []);

  return (
    <StudioContext.Provider
      value={{
        theme,
        mounted,
        setTheme,
        toggleTheme,
        soundEnabled,
        toggleSound,
        spotlightOpen,
        setSpotlightOpen,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside StudioProvider");
  }
  return ctx;
}
