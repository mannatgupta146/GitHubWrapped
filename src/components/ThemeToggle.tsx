"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const dark = document.documentElement.classList.contains("dark");
    setIsDark(dark);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="h-6.5 w-13 rounded-md border border-[#d0d7de] bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#21262d]"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition active:scale-95 ${
        isDark
          ? "border-[#30363d] bg-[#21262d] text-[#f0f6fc] hover:border-[#8b949e] hover:bg-[#30363d]"
          : "border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328] hover:border-[#afb8c1] hover:bg-[#eaeef2]"
      }`}
    >
      {isDark ? "Light" : "Dark"}
    </button>
  );
}
