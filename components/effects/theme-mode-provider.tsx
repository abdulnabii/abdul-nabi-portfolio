"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

interface ThemeModeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeModeContext = createContext<ThemeModeContextType>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeModeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");

  const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  };

  // Immediate client hydration from inline pre-paint script / localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("app_theme") as ThemeMode | null;
      const domLight = document.documentElement.classList.contains("light");
      const initial: ThemeMode =
        saved === "light" || saved === "dark" ? saved : domLight ? "light" : "dark";
      setThemeState(initial);
      applyTheme(initial);
    } catch {}
  }, []);

  const syncServerThemeMode = useCallback(async (force = false) => {
    try {
      let existingUserPref: string | null = null;
      try {
        existingUserPref = localStorage.getItem("app_theme");
      } catch {}

      // Preserve the visitor's explicit light/dark toggle across page navigations
      if (!force && (existingUserPref === "light" || existingUserPref === "dark")) {
        return;
      }

      const res = await fetch(`/api/admin/background-theme?t=${Date.now()}`, {
        cache: "no-store",
        headers: { "Pragma": "no-cache" },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.defaultMode === "light" || data?.defaultMode === "dark") {
          setThemeState(data.defaultMode as ThemeMode);
          applyTheme(data.defaultMode as ThemeMode);
          if (force) {
            try { localStorage.setItem("app_theme", data.defaultMode); } catch {}
          }
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    syncServerThemeMode(false);

    const handleModeChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.mode === "light" || detail?.mode === "dark") {
        setThemeState(detail.mode);
        applyTheme(detail.mode);
        try { localStorage.setItem("app_theme", detail.mode); } catch {}
      } else {
        syncServerThemeMode(true);
      }
    };

    // Keep React theme state aligned if documentElement classes change externally
    const observer = new MutationObserver(() => {
      const isLightDom = document.documentElement.classList.contains("light");
      setThemeState((prev) => {
        const next: ThemeMode = isLightDom ? "light" : "dark";
        return prev === next ? prev : next;
      });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Cross-tab sync
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "app_theme" && (e.newValue === "light" || e.newValue === "dark")) {
        setThemeState(e.newValue);
        applyTheme(e.newValue);
      }
    };

    window.addEventListener("theme-mode-changed", handleModeChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      observer.disconnect();
      window.removeEventListener("theme-mode-changed", handleModeChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [syncServerThemeMode]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    applyTheme(mode);
    try {
      localStorage.setItem("app_theme", mode);
    } catch {}
  };

  const toggleTheme = () => {
    const currentlyLight = document.documentElement.classList.contains("light") || theme === "light";
    setTheme(currentlyLight ? "dark" : "light");
  };

  return (
    <ThemeModeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
