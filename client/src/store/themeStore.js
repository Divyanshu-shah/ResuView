import { create } from 'zustand';

// ── Color Theme Presets ─────────────────────────────
// Each theme defines primary (main brand color) and accent (secondary highlight)
export const THEMES = {
    indigo: {
        name: 'Fluorescent',
        emoji: '⚡',
        primary: {
            50: '#edfff0', 100: '#d0ffda', 200: '#a0ffb5', 300: '#6aff85',
            400: '#39ff14', 500: '#2ee60e', 600: '#22bf08', 700: '#1a9a06',
            800: '#167c0a', 900: '#0f5e0d',
        },
        accent: {
            50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7',
            400: '#34d399', 500: '#10b981', 600: '#059669', 700: '#047857',
            800: '#065f46', 900: '#064e3b',
        },
        shimmer: ['#39ff14', '#34d399', '#39ff14', '#6aff85', '#39ff14'],
    },
    rose: {
        name: 'Rose',
        emoji: '🌹',
        primary: {
            50: '#fff1f2', 100: '#ffe4e6', 200: '#fecdd3', 300: '#fda4af',
            400: '#fb7185', 500: '#f43f5e', 600: '#e11d48', 700: '#be123c',
            800: '#9f1239', 900: '#881337',
        },
        accent: {
            50: '#fdf4ff', 100: '#fae8ff', 200: '#f5d0fe', 300: '#f0abfc',
            400: '#e879f9', 500: '#d946ef', 600: '#c026d3', 700: '#a21caf',
            800: '#86198f', 900: '#701a75',
        },
        shimmer: ['#fb7185', '#e879f9', '#fb7185', '#f9a8d4', '#fb7185'],
    },
    cyan: {
        name: 'Cyan',
        emoji: '🧊',
        primary: {
            50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc', 300: '#67e8f9',
            400: '#22d3ee', 500: '#06b6d4', 600: '#0891b2', 700: '#0e7490',
            800: '#155e75', 900: '#164e63',
        },
        accent: {
            50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac',
            400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d',
            800: '#166534', 900: '#14532d',
        },
        shimmer: ['#22d3ee', '#4ade80', '#22d3ee', '#67e8f9', '#22d3ee'],
    },
    amber: {
        name: 'Amber',
        emoji: '🔥',
        primary: {
            50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d',
            400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
            800: '#92400e', 900: '#78350f',
        },
        accent: {
            50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74',
            400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c',
            800: '#9a3412', 900: '#7c2d12',
        },
        shimmer: ['#fbbf24', '#fb923c', '#fbbf24', '#fcd34d', '#fbbf24'],
    },
    violet: {
        name: 'Violet',
        emoji: '🔮',
        primary: {
            50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd',
            400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9',
            800: '#5b21b6', 900: '#4c1d95',
        },
        accent: {
            50: '#fdf2f8', 100: '#fce7f3', 200: '#fbcfe8', 300: '#f9a8d4',
            400: '#f472b6', 500: '#ec4899', 600: '#db2777', 700: '#be185d',
            800: '#9d174d', 900: '#831843',
        },
        shimmer: ['#a78bfa', '#f472b6', '#a78bfa', '#c4b5fd', '#a78bfa'],
    },
};

// Apply theme CSS custom properties to :root
function applyTheme(themeKey) {
    const theme = THEMES[themeKey];
    if (!theme) return;

    const root = document.documentElement;

    // Set primary colors
    Object.entries(theme.primary).forEach(([shade, hex]) => {
        root.style.setProperty(`--color-primary-${shade}`, hex);
    });

    // Set accent colors
    Object.entries(theme.accent).forEach(([shade, hex]) => {
        root.style.setProperty(`--color-accent-${shade}`, hex);
    });

    // Set shimmer gradient colors as CSS variables
    theme.shimmer.forEach((hex, i) => {
        root.style.setProperty(`--shimmer-${i}`, hex);
    });
}

const useThemeStore = create((set) => ({
    colorTheme: localStorage.getItem('colorTheme') || 'indigo',

    setColorTheme: (themeKey) => {
        localStorage.setItem('colorTheme', themeKey);
        applyTheme(themeKey);
        set({ colorTheme: themeKey });
    },

    // Call on app mount to apply saved theme
    initializeTheme: () => {
        const saved = localStorage.getItem('colorTheme') || 'indigo';
        applyTheme(saved);
        set({ colorTheme: saved });
    },
}));

export default useThemeStore;
