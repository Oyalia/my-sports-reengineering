"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Moon, Sun, Search, Menu, LogIn, Bell, ChevronDown, X,
  FileText, Activity, Award, Star, Settings, HelpCircle,
  ChevronRight, Info, Smartphone, Crosshair, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Side Menu ──────────────────────────────────────────────────
function SideMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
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
    { href: "/",        icon: FileText,  label: "Новини"    },
    { href: "/matches", icon: Activity,   label: "Live матчі" },
    { href: "#",        icon: Award,     label: "Футбол" },
    { href: "#",        icon: Star,       label: "Обране" },
  ];

  const sports = [
    { icon: Award,     label: "Футбол"    },
    { icon: Activity,  label: "Баскетбол"  },
    { icon: Crosshair, label: "Теніс"      },
    { icon: Activity,  label: "Хокей"      },
    { icon: Activity,  label: "Волейбол"  },
    { icon: Activity,  label: "Гандбол"    },
    { icon: Activity,  label: "Снукер"     },
    { icon: Zap,       label: "Формула 1"       },
  ];

  const bottomLinks = [
    { icon: Info,        label: "Про нас"   },
    { icon: HelpCircle,  label: "Контакти" },
    { icon: Smartphone,  label: "Додаток" },
    { icon: Settings,    label: "Меню"       },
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
            aria-label="Закрити меню"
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
                key={link.href + link.label}
                href={link.href}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-3 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors group"
              >
                <link.icon className="h-5 w-5 text-white/50 group-hover:text-[#ee2e24] transition-colors" />
                <span className="text-sm font-semibold">{link.label}</span>
                <ChevronRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
              </Link>
            ))}
          </nav>

          <div className="mx-4 border-t border-white/10" />

          {/* Sports grid */}
          <div className="px-4 py-4">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3 px-1">
              Більше
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {sports.map((s) => (
                <button
                  key={s.label}
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors text-left text-sm font-medium"
                >
                  <s.icon className="h-4 w-4 text-white/50 group-hover:text-[#ee2e24] transition-colors" />
                  <span className="text-[12px] font-semibold">{s.label}</span>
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
                {theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему"}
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
          <p className="text-[10px] text-white/30">© 2026 MYSPORTS. Всі права захищені.</p>
        </div>
      </aside>
    </>
  );
}

// ── Main Header ────────────────────────────────────────────────
export function Header() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session, status } = useSession();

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
              aria-label="Пошук" id="header-search-btn">
              <Search className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon"
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label="Сповіщення" id="header-notifications-btn">
              <Bell className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon"
              onClick={toggleTheme}
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label={theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему"}
              id="theme-toggle-btn">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {/* Login / Profile */}
            {status === "loading" ? (
              <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse ml-1" />
            ) : session ? (
              <Link href="/dashboard" className="ml-1">
                <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 gap-2 text-sm font-medium">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="Профіль" className="w-5 h-5 rounded-full" />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white">
                      {session.user?.name?.[0]?.toUpperCase() || session.user?.email?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                  <span className="hidden sm:inline">{session.user?.name?.split(" ")[0] || "Профіль"}</span>
                </Button>
              </Link>
            ) : (
              <Link href="/login" className="ml-1">
                <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 gap-2 text-sm font-medium" id="login-btn">
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">ВХІД</span>
                </Button>
              </Link>
            )}

            {/* Burger — opens side menu */}
            <Button variant="ghost" size="icon"
              onClick={() => setMenuOpen(true)}
              className="text-white/80 hover:text-white hover:bg-white/10"
              aria-label="Меню"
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
