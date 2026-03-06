import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, X } from 'lucide-react';
import useThemeStore, { THEMES } from '../../store/themeStore';

export default function ThemeSwitcher() {
    const [isOpen, setIsOpen] = useState(false);
    const { colorTheme, setColorTheme } = useThemeStore();
    const panelRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        function handleClick(e) {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }
        if (isOpen) document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        function handleKey(e) {
            if (e.key === 'Escape') setIsOpen(false);
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, []);

    const themeKeys = Object.keys(THEMES);

    return (
        <div ref={panelRef} className="fixed bottom-6 right-6 z-[999]" id="theme-switcher">
            {/* ── Floating Trigger Button ── */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-12 h-12 rounded-full flex items-center justify-center shadow-2xl border border-dark-700/50 relative overflow-hidden"
                style={{
                    background: `linear-gradient(135deg, ${THEMES[colorTheme].primary[500]}, ${THEMES[colorTheme].accent[500]})`,
                }}
                aria-label="Change color theme"
                id="theme-switcher-toggle"
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div
                            key="close"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <X className="w-5 h-5 text-white" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="palette"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Palette className="w-5 h-5 text-white" />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Subtle pulse ring */}
                {!isOpen && (
                    <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{
                            border: `2px solid ${THEMES[colorTheme].primary[400]}`,
                        }}
                        animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    />
                )}
            </motion.button>

            {/* ── Theme Palette Panel ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="absolute bottom-16 right-0 p-4 rounded-2xl border border-dark-700/60 shadow-2xl min-w-[220px]"
                        style={{
                            background: 'rgba(15, 23, 42, 0.95)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                        }}
                        id="theme-panel"
                    >
                        <p className="text-[11px] uppercase tracking-[0.15em] font-bold text-dark-500 mb-3 px-1">
                            Color Theme
                        </p>

                        <div className="flex flex-col gap-1.5">
                            {themeKeys.map((key, i) => {
                                const theme = THEMES[key];
                                const isActive = colorTheme === key;
                                return (
                                    <motion.button
                                        key={key}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.04, duration: 0.2 }}
                                        onClick={() => {
                                            setColorTheme(key);
                                        }}
                                        className={`
                                            flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group
                                            ${isActive
                                                ? 'bg-dark-800 border border-dark-600'
                                                : 'hover:bg-dark-800/60 border border-transparent'
                                            }
                                        `}
                                        id={`theme-option-${key}`}
                                    >
                                        {/* Color preview dots */}
                                        <div className="flex gap-1 shrink-0">
                                            <div
                                                className="w-4 h-4 rounded-full shadow-inner"
                                                style={{ background: theme.primary[500] }}
                                            />
                                            <div
                                                className="w-4 h-4 rounded-full shadow-inner"
                                                style={{ background: theme.accent[500] }}
                                            />
                                        </div>

                                        {/* Label */}
                                        <span className={`text-sm font-medium flex-grow ${isActive ? 'text-white' : 'text-dark-300 group-hover:text-dark-100'}`}>
                                            {theme.emoji} {theme.name}
                                        </span>

                                        {/* Active indicator */}
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeTheme"
                                                className="w-2 h-2 rounded-full shrink-0"
                                                style={{ background: theme.primary[400] }}
                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                            />
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Current theme gradient preview strip */}
                        <div className="mt-3 h-1.5 rounded-full overflow-hidden">
                            <motion.div
                                key={colorTheme}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                                className="h-full w-full origin-left rounded-full"
                                style={{
                                    background: `linear-gradient(90deg, ${THEMES[colorTheme].primary[500]}, ${THEMES[colorTheme].accent[500]}, ${THEMES[colorTheme].primary[400]})`,
                                }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
