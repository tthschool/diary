import { create } from "zustand";

type Theme = "light" | "dark";

const THEME_KEY = "diary.v1.theme";

function applyTheme(t: Theme) {
    document.documentElement.dataset.theme = t;
}

interface ThemeState {
    theme: Theme;
    setTheme: (t: Theme) => void;
    toggle: () => void;
}

// Khởi tạo: ưu tiên localStorage, mặc định "light"
const initial: Theme = (localStorage.getItem(THEME_KEY) as Theme) || "light";
applyTheme(initial);

export const useThemeStore = create<ThemeState>((set, get) => ({
    theme: initial,
    setTheme: (t) => {
        localStorage.setItem(THEME_KEY, t);
        applyTheme(t);
        set({ theme: t });
    },
    toggle: () => {
        const next = get().theme === "light" ? "dark" : "light";
        get().setTheme(next);
    },
}));
