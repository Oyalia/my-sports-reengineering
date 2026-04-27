"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useLang, LANGUAGES, type Language } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import {
  Moon, Sun, Search, Menu, LogIn, Bell, ChevronDown, X,
  Newspaper, Activity, Trophy, Star, Settings, HelpCircle,
  ChevronRight, Info, Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Per-language badge colors (renders consistently on Windows) ──
const LANG_COLORS: Record<string, { bg: string; text: string }> = {
  uk: { bg: "#FCD116", text: "#003087" },
  en: { bg: "#012169", text: "#ffffff" },
  pl: { bg: "#DC143C", text: "#ffffff" },
};

// ── Language Selector ────────────────────────────────────────────
function LanguageSelector() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const badge = LANG_COLORS[lang] ?? { bg: "#555", text: "#fff" };

  return (
    <div ref={ref} className="relative">
      <button
        id="lang-selector-btn"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 px-1.5 py-1.5 rounded-md transition-colors",
          "text-white/80 hover:text-white hover:bg-white/10",
          open && "bg-white/10 text-white"
        )}
        aria-label={t("nav.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {/* Colored circle badge — no emoji, works on Windows */}
        <span
          style={{ background: badge.bg, color: badge.text }}
          className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[9px] font-black leading-none select-none"
        >
          {current.label}
        </span>
        <ChevronDown className={cn(
          "h-3 w-3 opacity-50 transition-transform duration-200",
          open && "rotate-180"
        )} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-border/50 shadow-xl z-[60] bg-[#001e28] overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-white/10">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">
              {t("nav.language")}
            </span>
          </div>
          {LANGUAGES.map((l) => {
            const lb = LANG_COLORS[l.code] ?? { bg: "#555", text: "#fff" };
            return (
              <button
                key={l.code}
                role="option"
                aria-selected={l.code === lang}
                id={`lang-option-${l.code}`}
                onClick={() => { setLang(l.code as Language); setOpen(false); }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors",
                  l.code === lang
                    ? "bg-[#ee2e24]/20 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <span
                  style={{ background: lb.bg, color: lb.text }}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[11px] font-black shrink-0 select-none"
                >
                  {l.label}
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{l.label}</span>
                  <span className="text-[11px] text-white/50">{l.nativeName}</span>
                </div>
                {l.code === lang && (
                  <span className="ml-auto text-[#ee2e24] text-sm font-bold">✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Side Menu ──────────────────────────────────────────────────
function SideMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, setLang } = useLang();
  const { theme, toggleTheme } = useTheme();

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const navLinks = [
    { href: "/",        icon: Newspaper,  labelKey: "nav.news"    },
    { href: "/matches", icon: Activity,   labelKey: "nav.matches" },
    { href: "#",        icon: Trophy,     labelKey: "sports.football" },
    { href: "#",        icon: Star,       labelKey: "sports.favorites" },
  ];

  const sports = [
    { emoji: "⚽", key: "sports.football"    },
    { emoji: "🏀", key: "sports.basketball"  },
    { emoji: "🎾", key: "sports.tennis"      },
    { emoji: "🏒", key: "sports.hockey"      },
    { emoji: "🏐", key: "sports.volleyball"  },
    { emoji: "🤾", key: "sports.handball"    },
    { emoji: "🎱", key: "sports.snooker"     },
    { emoji: "🏎️", key: "cat.formula1"       },
  ];

  const bottomLinks = [
    { icon: Info,        label: t("footer.about")   },
    { icon: HelpCircle,  label: t("footer.contact") },
    { icon: Smartphone,  label: t("footer.app") ?? "App" },
    { icon: Settings,    label: t("nav.menu")       },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />

      {/* Panel */}
      <aside
        id="side-menu"
        className={cn(
          "fixed top-0 right-0 h-full w-80 max-w-[90vw] z-[80]",
          "bg-[#001e28] border-l border-white/10 flex flex-col",
          "transition-transform duration-300 ease-out shadow-2xl",
          open ? "translate-x-0" : "translate-x-full"
        )}
        aria-hidden={!open}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-white/10 shrink-0">
          <span className="text-white font-black text-lg tracking-tight">
            MY<span className="text-[#ee2e24]">SPORTS</span>
          </span>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
            aria-label="Close menu"
            id="side-menu-close-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">

          {/* Main Nav */}
          <nav className="px-3 pt-4 pb-2">
            {navLinks.map((link) => (
              <Link
                key={link.href + link.labelKey}
                href={link.href}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-3 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors group"
              >
                <link.icon className="h-5 w-5 text-white/50 group-hover:text-[#ee2e24] transition-colors" />
                <span className="text-sm font-semibold">{t(link.labelKey)}</span>
                <ChevronRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
              </Link>
            ))}
          </nav>

          <div className="mx-4 border-t border-white/10" />

          {/* Sports grid */}
          <div className="px-4 py-4">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3 px-1">
              {t("sports.more")}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {sports.map((s) => (
                <button
                  key={s.key}
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors text-left text-sm font-medium"
                >
                  <span className="text-base">{s.emoji}</span>
                  <span className="text-[12px] font-semibold">{t(s.key)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-4 border-t border-white/10" />

          {/* Language */}
          <div className="px-4 py-4">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3 px-1">
              {t("nav.language")}
            </p>
            <div className="flex gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code as Language)}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-1 py-2.5 rounded-lg border transition-all text-xs font-bold",
                    lang === l.code
                      ? "border-[#ee2e24] bg-[#ee2e24]/15 text-white"
                      : "border-white/10 text-white/50 hover:border-white/30 hover:text-white/80"
                  )}
                >
                  <span className="text-xl">{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-4 border-t border-white/10" />

          {/* Theme toggle */}
          <div className="px-4 py-4">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              {theme === "dark"
                ? <Sun className="h-5 w-5 text-yellow-400" />
                : <Moon className="h-5 w-5 text-blue-400" />}
              <span className="text-sm font-semibold">
                {theme === "dark" ? t("nav.theme.light") : t("nav.theme.dark")}
              </span>
            </button>
          </div>

          <div className="mx-4 border-t border-white/10" />

          {/* Bottom links */}
          <div className="px-3 py-3">
            {bottomLinks.map((link) => (
              <button
                key={link.label}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/5 transition-colors"
              >
                <link.icon className="h-4 w-4" />
                <span className="text-xs font-medium">{link.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-4 border-t border-white/10">
          <p className="text-[10px] text-white/30">{t("footer.rights")}</p>
        </div>
      </aside>
    </>
  );
}

// ── Main Header ────────────────────────────────────────────────
export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fs-header sticky top-0 z-50 w-full">
        <div className="fs-header-inner flex items-center justify-between px-4 h-14">

          {/* ── Logo ── */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9">
              <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9">
                <rect width="36" height="36" rx="8" fill="#ee2e24" />
                <path
                  d="M6 26V10l6 8 6-8v16M24 10v16M24 18h6M30 10v16"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-white font-black text-xl tracking-tight">
              MY<span className="text-[#ee2e24]">SPORTS</span>
            </span>
          </div>

          {/* ── Right Controls ── */}
          <div className="flex items-center gap-0.5">

            <Button variant="ghost" size="icon"
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label={t("nav.search")} id="header-search-btn">
              <Search className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon"
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label={t("nav.notifications")} id="header-notifications-btn">
              <Bell className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon"
              onClick={toggleTheme}
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label={theme === "dark" ? t("nav.theme.light") : t("nav.theme.dark")}
              id="theme-toggle-btn">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {/* Language — flag only */}
            <LanguageSelector />

            {/* Login */}
            <Button variant="ghost"
              className="text-white/80 hover:text-white hover:bg-white/10 gap-2 text-sm font-medium ml-1"
              id="login-btn">
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">{t("nav.login")}</span>
            </Button>

            {/* Burger — opens side menu */}
            <Button variant="ghost" size="icon"
              onClick={() => setMenuOpen(true)}
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label={t("nav.menu")}
              aria-expanded={menuOpen}
              aria-controls="side-menu"
              id="header-menu-btn">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Side Menu */}
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
