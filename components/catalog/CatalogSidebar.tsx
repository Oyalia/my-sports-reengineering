"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Trophy, Users, Home, ChevronDown, ChevronRight,
  Zap, Star, LayoutGrid
} from "lucide-react";
import { useState } from "react";

const SPORTS = [
  { key: "FOOTBALL",   label: "Футбол",    emoji: "⚽", color: "#22c55e" },
  { key: "BASKETBALL", label: "Баскетбол", emoji: "🏀", color: "#3b82f6" },
  { key: "HOCKEY",     label: "Хокей",     emoji: "🏒", color: "#06b6d4" },
  { key: "TENNIS",     label: "Теніс",     emoji: "🎾", color: "#f59e0b" },
];

const MAIN_NAV = [
  { href: "/catalog", label: "Огляд", icon: LayoutGrid },
  { href: "/catalog/leagues", label: "Всі ліги", icon: Trophy },
  { href: "/catalog/teams", label: "Всі команди", icon: Users },
];

interface SidebarSection {
  label: string;
  defaultOpen?: boolean;
  items: { href: string; label: string; badge?: string }[];
}

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    label: "Навігація",
    defaultOpen: true,
    items: [
      { href: "/catalog", label: "Огляд" },
      { href: "/catalog/leagues", label: "Ліги" },
      { href: "/catalog/teams", label: "Команди" },
    ],
  },
  {
    label: "Футбол ⚽",
    defaultOpen: true,
    items: [
      { href: "/catalog/leagues?sport=FOOTBALL", label: "Всі футбольні ліги" },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Premier+League", label: "Premier League", badge: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
      { href: "/catalog/leagues?sport=FOOTBALL&name=La+Liga", label: "La Liga", badge: "🇪🇸" },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Serie+A", label: "Serie A", badge: "🇮🇹" },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Bundesliga", label: "Bundesliga", badge: "🇩🇪" },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Ligue+1", label: "Ligue 1", badge: "🇫🇷" },
    ],
  },
  {
    label: "Баскетбол 🏀",
    defaultOpen: false,
    items: [
      { href: "/catalog/leagues?sport=BASKETBALL", label: "Всі баскетбольні ліги" },
      { href: "/catalog/leagues?sport=BASKETBALL&name=NBA", label: "NBA", badge: "🇺🇸" },
      { href: "/catalog/leagues?sport=BASKETBALL&name=EuroLeague", label: "EuroLeague", badge: "🇪🇺" },
    ],
  },
  {
    label: "Хокей 🏒",
    defaultOpen: false,
    items: [
      { href: "/catalog/leagues?sport=HOCKEY", label: "Всі хокейні ліги" },
      { href: "/catalog/leagues?sport=HOCKEY&name=NHL", label: "NHL", badge: "🇺🇸" },
      { href: "/catalog/leagues?sport=HOCKEY&name=KHL", label: "KHL", badge: "🇷🇺" },
    ],
  },
  {
    label: "Теніс 🎾",
    defaultOpen: false,
    items: [
      { href: "/catalog/leagues?sport=TENNIS", label: "Всі тенісні тури" },
      { href: "/catalog/leagues?sport=TENNIS&name=ATP+Masters+1000", label: "ATP Masters", badge: "🏆" },
      { href: "/catalog/leagues?sport=TENNIS&name=Grand+Slam", label: "Grand Slam", badge: "⭐" },
    ],
  },
];

function CollapseSection({ section }: { section: SidebarSection }) {
  const [open, setOpen] = useState(section.defaultOpen ?? false);
  const pathname = usePathname();

  return (
    <div className="space-y-0.5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-white/30 hover:text-white/60 transition-colors rounded-lg hover:bg-white/4 group"
      >
        <span>{section.label}</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 ${open ? "" : "-rotate-90"}`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-200 ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
      >
        {/* Left border line — Tailwind docs style */}
        <ul className="flex flex-col border-l border-white/10 ml-3">
          {section.items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/catalog" && pathname.startsWith(item.href.split("?")[0]));

            return (
              <li key={item.href} className="-ml-px">
                <Link
                  href={item.href}
                  className={`
                    flex items-center justify-between
                    pl-4 pr-3 py-1.5 text-sm
                    border-l transition-all duration-150
                    ${isActive
                      ? "border-[#ee2e24] text-white font-semibold"
                      : "border-transparent text-white/45 hover:text-white hover:border-white/30"
                    }
                  `}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] opacity-60">{item.badge}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function CatalogSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto w-56 flex-shrink-0 hidden lg:flex flex-col gap-1 py-6 pr-4 border-r border-white/5">
      {/* Logo */}
      <div className="mb-4 px-3">
        <Link href="/" className="flex items-center gap-2 group no-underline">
          <div className="w-6 h-6 rounded-md bg-[#ee2e24] flex items-center justify-center">
            <Zap className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-white font-black text-sm tracking-tight">
            MY<span className="text-[#ee2e24]">SPORTS</span>
          </span>
        </Link>
      </div>

      <div className="space-y-1">
        {SIDEBAR_SECTIONS.map((section) => (
          <CollapseSection key={section.label} section={section} />
        ))}
      </div>

      {/* Bottom links */}
      <div className="mt-auto pt-4 border-t border-white/5 px-3 space-y-1">
        <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-2">Каталог v1.0</p>
        <Link
          href="/"
          className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition-colors no-underline"
        >
          <Home className="h-3 w-3" /> Головна
        </Link>
      </div>
    </aside>
  );
}
