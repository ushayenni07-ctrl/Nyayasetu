import React, { useContext } from "react";
import { Sun, Moon } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext.jsx";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-300 dark:border-ink-700 bg-white dark:bg-ink-900/40 hover:bg-gray-100 dark:hover:bg-ink-800/60 transition-colors"
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-gray-900 dark:text-parchment-100/80" />
      ) : (
        <Moon className="w-5 h-5 text-gray-900 dark:text-parchment-100/80" />
      )}
    </button>
  );
}


