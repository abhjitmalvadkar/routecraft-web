import { create } from "zustand";

type Theme = "light" | "dark" | "system";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  initialize: () => void;
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    root.classList.toggle("dark", prefersDark);
  } else {
    root.classList.toggle("dark", theme === "dark");
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: "system",

  setTheme: (theme: Theme) => {
    localStorage.setItem("routecraft-theme", theme);
    applyTheme(theme);
    set({ theme });
  },

  initialize: () => {
    const stored = localStorage.getItem("routecraft-theme") as Theme | null;
    const theme = stored || "system";
    applyTheme(theme);
    set({ theme });

    // Listen for system preference changes
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", () => {
        const current = localStorage.getItem("routecraft-theme") as Theme;
        if (current === "system" || !current) {
          applyTheme("system");
        }
      });
  },
}));
