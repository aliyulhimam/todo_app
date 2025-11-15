"use client";

import { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

function useThemeState() {
  return useState(() => {
    // This only runs once on client-side
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
}

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useThemeState();

  useEffect(() => {
    // Apply theme to HTML on mount and whenever isDark changes
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [isDark]);

  // Toggle theme
  const toggleTheme = () => {
    setIsDark((prev) => {
      const newDark = !prev;
      localStorage.setItem("theme", newDark ? "dark" : "light");
      return newDark;
    });
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
