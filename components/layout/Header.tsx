"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Moon, Sun, Search, Menu, LogIn, Bell, ChevronDown, X,
  FileText, Activity, Award, Star, Settings, HelpCircle,
  ChevronRight, Info, Crosshair, Zap, Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CatalogHeaderControls } from "@/components/catalog/CatalogHeaderControls";
import { SportIcon } from "@/components/catalog/SportIcon";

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
      <header className="fs-header sticky top-0 z-50 w-full bg-[#001e28]">
        <div className="fs-header-inner flex items-center justify-between px-4 h-16 max-w-screen-2xl mx-auto">
          
          {/* ── Left side: Sports Nav ── */}
          <div className="flex items-center gap-8">

            {/* ── Main Sports Navigation ── */}
            <nav className="hidden lg:flex items-center gap-1">
              <Link href="/catalog/leagues?sport=FOOTBALL" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white/80 hover:text-white transition-colors uppercase tracking-wide">
                <SportIcon sportType="FOOTBALL" className="w-5 h-5" /> Футбол
              </Link>
              <Link href="/catalog/leagues?sport=BASKETBALL" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white/80 hover:text-white transition-colors uppercase tracking-wide">
                <SportIcon sportType="BASKETBALL" className="w-5 h-5" /> Баскетбол
              </Link>
              <Link href="/catalog/leagues?sport=HOCKEY" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white/80 hover:text-white transition-colors uppercase tracking-wide">
                <SportIcon sportType="HOCKEY" className="w-5 h-5" /> Хокей
              </Link>
              <Link href="/catalog/leagues?sport=TENNIS" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white/80 hover:text-white transition-colors uppercase tracking-wide">
                <SportIcon sportType="TENNIS" className="w-5 h-5" /> Теніс
              </Link>
              <Link href="/pricing" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white/80 hover:text-white transition-colors uppercase tracking-wide">
                <Star className="w-5 h-5" /> Ціни
              </Link>
            </nav>
          </div>

          {/* ── Right Controls ── */}
          <div className="flex items-center gap-2">
            <CatalogHeaderControls />

            <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />

            {/* Burger — opens side menu */}
            <Button variant="ghost" size="icon"
              onClick={() => setMenuOpen(true)}
              className="text-white/80 hover:text-white hover:bg-white/10 rounded-full"
              aria-label="Меню"
              aria-expanded={menuOpen}
              aria-controls="side-menu"
              id="header-menu-btn">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>

      {/* Side Menu */}
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
