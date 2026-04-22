"use client";

import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Search, Menu, LogIn, Bell } from "lucide-react";

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="fs-header sticky top-0 z-50 w-full">
      <div className="fs-header-inner flex items-center justify-between px-4 h-14">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 relative">
              <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
                <circle cx="16" cy="16" r="16" fill="#ee2e24" />
                <path
                  d="M8 12h10M8 16h8M8 20h12"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M22 10l4 6-4 6"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-white font-bold text-xl tracking-wider uppercase">
              Flash<span className="text-[#ee2e24]">Score</span>
            </span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Пошук"
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Сповіщення"
          >
            <Bell className="h-5 w-5" />
          </Button>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label={theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему"}
            id="theme-toggle-btn"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          <Button
            variant="ghost"
            className="text-white/80 hover:text-white hover:bg-white/10 gap-2 text-sm font-medium"
            id="login-btn"
          >
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">ВХІД</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Меню"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
