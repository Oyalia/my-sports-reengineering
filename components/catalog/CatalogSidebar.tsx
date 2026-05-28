"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Trophy, Users, Home, ChevronDown,
  Zap, LayoutGrid, Search, Star,
} from "lucide-react";
import { useState, Suspense } from "react";

const SPORTS = [
  { key: "FOOTBALL",   label: "Футбол",    emoji: "⚽", color: "#22c55e" },
  { key: "BASKETBALL", label: "Баскетбол", emoji: "🏀", color: "#3b82f6" },
  { key: "HOCKEY",     label: "Хокей",     emoji: "🏒", color: "#06b6d4" },
  { key: "TENNIS",     label: "Теніс",     emoji: "🎾", color: "#f59e0b" },
];

interface SidebarSection {
  label: string;
  defaultOpen?: boolean;
  color?: string;
  items: { href: string; label: string; badge?: string; exact?: boolean }[];
}

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    label: "Навігація",
    defaultOpen: true,
    color: "#ee2e24",
    items: [
      { href: "/catalog",         label: "Огляд",    exact: true },
      { href: "/catalog/leagues", label: "Ліги",     exact: true },
      { href: "/catalog/teams",   label: "Команди",  exact: true },
    ],
  },
  {
    label: "Футбол ⚽",
    defaultOpen: true,
    color: "#22c55e",
    items: [
      { href: "/catalog/leagues?sport=FOOTBALL",                           label: "Всі футбольні ліги", exact: true },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Premier+League",       label: "Premier League",   badge: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", exact: true },
      { href: "/catalog/leagues?sport=FOOTBALL&name=La+Liga",              label: "La Liga",          badge: "🇪🇸", exact: true },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Serie+A",              label: "Serie A",          badge: "🇮🇹", exact: true },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Bundesliga",           label: "Bundesliga",       badge: "🇩🇪", exact: true },
      { href: "/catalog/leagues?sport=FOOTBALL&name=Ligue+1",              label: "Ligue 1",          badge: "🇫🇷", exact: true },
    ],
  },
  {
    label: "Баскетбол 🏀",
    defaultOpen: false,
    color: "#3b82f6",
    items: [
      { href: "/catalog/leagues?sport=BASKETBALL",                         label: "Всі баскетбольні ліги", exact: true },
      { href: "/catalog/leagues?sport=BASKETBALL&name=NBA",                label: "NBA",         badge: "🇺🇸", exact: true },
      { href: "/catalog/leagues?sport=BASKETBALL&name=EuroLeague",         label: "EuroLeague",  badge: "🇪🇺", exact: true },
    ],
  },
  {
    label: "Хокей 🏒",
    defaultOpen: false,
    color: "#06b6d4",
    items: [
      { href: "/catalog/leagues?sport=HOCKEY",                             label: "Всі хокейні ліги", exact: true },
      { href: "/catalog/leagues?sport=HOCKEY&name=NHL",                    label: "NHL", badge: "🇺🇸", exact: true },
      { href: "/catalog/leagues?sport=HOCKEY&name=SHL",                    label: "SHL", badge: "🇸🇪", exact: true },
      { href: "/catalog/leagues?sport=HOCKEY&name=Liiga",                  label: "Liiga", badge: "🇫🇮", exact: true },
    ],
  },
  {
    label: "Теніс 🎾",
    defaultOpen: false,
    color: "#f59e0b",
    items: [
      { href: "/catalog/leagues?sport=TENNIS",                             label: "Всі тенісні тури", exact: true },
      { href: "/catalog/leagues?sport=TENNIS&name=ATP+Masters+1000",       label: "ATP Masters", badge: "🏆", exact: true },
      { href: "/catalog/leagues?sport=TENNIS&name=Grand+Slam",             label: "Grand Slam",  badge: "⭐", exact: true },
    ],
  },
];

// ─── Helper: check if a sidebar item is active ───────────────────────────────
function useIsItemActive(item: SidebarSection["items"][0]) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [itemPath, itemQuery] = item.href.split("?");
  const currentQuery = searchParams.toString();
  const normalizedCurrent = currentQuery ? `${pathname}?${currentQuery}` : pathname;
  const normalizedItem    = itemQuery    ? `${itemPath}?${itemQuery}`     : itemPath;

  if (item.exact) {
    return normalizedCurrent === normalizedItem;
  }
  return pathname.startsWith(itemPath);
}

function SidebarLink({ item, accentColor }: { item: SidebarSection["items"][0]; accentColor: string }) {
  const isActive = useIsItemActive(item);

  return (
    <li className="-ml-px">
      <Link
        href={item.href}
        className={`
          flex items-center justify-between
          pl-4 pr-3 py-1.5 text-sm
          border-l transition-all duration-150 rounded-r-md
          ${isActive
            ? "border-[--accent] text-white font-semibold bg-white/5"
            : "border-transparent text-white/45 hover:text-white hover:border-white/20 hover:bg-white/3"
          }
        `}
        style={{ "--accent": accentColor } as React.CSSProperties}
      >
        <span>{item.label}</span>
        {item.badge && (
          <span className="text-[10px] opacity-60">{item.badge}</span>
        )}
      </Link>
    </li>
  );
}

function CollapseSection({ section }: { section: SidebarSection }) {
  const [open, setOpen] = useState(section.defaultOpen ?? false);
  const accentColor = section.color ?? "#ee2e24";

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
        <ul className="flex flex-col border-l border-white/10 ml-3">
          {section.items.map((item) => (
            <SidebarLink key={item.href} item={item} accentColor={accentColor} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Main Sidebar Component ───────────────────────────────────────────────────
export function CatalogSidebar() {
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

      {/* Search pill */}
      <Link
        href="/search"
        className="mx-3 mb-3 flex items-center gap-2 px-3 py-2 rounded-lg border border-white/8 bg-white/4 text-white/30 text-xs hover:bg-white/8 hover:text-white/60 transition-all no-underline group"
      >
        <Search className="h-3 w-3 group-hover:text-white/60" />
        <span>Пошук...</span>
        <span className="ml-auto text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">⌘K</span>
      </Link>

      {/* Sections */}
      <Suspense fallback={null}>
        <div className="space-y-1">
          {SIDEBAR_SECTIONS.map((section) => (
            <CollapseSection key={section.label} section={section} />
          ))}
        </div>
      </Suspense>

      {/* Favourites stub */}
      <div className="mt-4 mx-3 px-3 py-3 rounded-xl border border-dashed border-white/10 flex items-center gap-2">
        <Star className="h-3.5 w-3.5 text-[#f59e0b]" />
        <span className="text-xs text-white/30">Вибрані команди</span>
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
