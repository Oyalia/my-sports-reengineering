"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLang, LANGUAGES, type Language } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Search, Menu, LogIn, Bell, ChevronDown, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Language Dropdown ─────────────────────────────────────────
function LanguageSelector() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        id="lang-selector-btn"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1.5 px-2 py-1.5 rounded-md text-sm font-semibold transition-colors",
          "text-white/80 hover:text-white hover:bg-white/10",
          open && "bg-white/10 text-white"
        )}
        aria-label={t("nav.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe className="h-4 w-4 opacity-70" />
        <span className="text-base leading-none">{current.flag}</span>
        <span className="text-xs font-bold tracking-wide">{current.label}</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 opacity-60 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="listbox"
          className={cn(
            "absolute right-0 top-full mt-1 w-44 rounded-lg border border-border/50 shadow-xl z-50",
            "bg-[#001e28] overflow-hidden"
          )}
        >
          <div className="px-3 py-2 border-b border-white/10">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">
              {t("nav.language")}
            </span>
          </div>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={l.code === lang}
              id={`lang-option-${l.code}`}
              onClick={() => {
                setLang(l.code as Language);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors",
                l.code === lang
                  ? "bg-[#ee2e24]/20 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <span className="text-xl leading-none">{l.flag}</span>
              <div className="flex flex-col">
                <span className="text-sm font-bold">{l.label}</span>
                <span className="text-[11px] text-white/50">{l.nativeName}</span>
              </div>
              {l.code === lang && (
                <span className="ml-auto text-[#ee2e24] text-sm font-bold">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Header ────────────────────────────────────────────────
export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLang();

  return (
    <header className="fs-header sticky top-0 z-50 w-full">
      <div className="fs-header-inner flex items-center justify-between px-4 h-14">

        {/* ── Logo / Brand ── */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {/* Icon mark */}
            <div className="w-9 h-9 relative">
              <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9">
                <rect width="36" height="36" rx="8" fill="#ee2e24" />
                {/* M letter */}
                <path
                  d="M6 26V10l6 8 6-8v16M24 10v16M24 18h6M30 10v16"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            {/* Wordmark */}
            <span className="text-white font-black text-xl tracking-tight">
              MY<span className="text-[#ee2e24]">SPORTS</span>
            </span>
          </div>
        </div>

        {/* ── Right Controls ── */}
        <div className="flex items-center gap-0.5">

          {/* Search */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label={t("nav.search")}
            id="header-search-btn"
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label={t("nav.notifications")}
            id="header-notifications-btn"
          >
            <Bell className="h-5 w-5" />
          </Button>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label={theme === "dark" ? t("nav.theme.light") : t("nav.theme.dark")}
            id="theme-toggle-btn"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {/* Language selector */}
          <LanguageSelector />

          {/* Login */}
          <Button
            variant="ghost"
            className="text-white/80 hover:text-white hover:bg-white/10 gap-2 text-sm font-medium ml-1"
            id="login-btn"
          >
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">{t("nav.login")}</span>
          </Button>

          {/* Burger */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 hover:text-white hover:bg-white/10"
            aria-label={t("nav.menu")}
            id="header-menu-btn"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
