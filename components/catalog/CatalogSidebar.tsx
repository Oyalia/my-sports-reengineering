"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Home, ChevronDown, Star, Heart, X,
} from "lucide-react";
import { useState, Suspense, useSyncExternalStore } from "react";
import { SportIcon } from "@/components/catalog/SportIcon";
import { SportImage } from "@/components/catalog/SportImage";
import { Twemoji } from "@/components/ui/Twemoji";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";

// ─── Types ───────────────────────────────────────────────────────────────────
export type FavoriteType = "team" | "player" | "match";

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  name: string;
  logo?: string;
  teamId?: string;
  slug?: string;
  team?: { slug?: string };
}

// ─── Favorites Store (localStorage) ─────────────────────────────────────────
const FAV_KEY = "mysports_favorites";
const EMPTY_FAVORITES: FavoriteItem[] = [];
let cachedRawFavs: string | null = null;
let cachedFavs: FavoriteItem[] = EMPTY_FAVORITES;

export function getFavorites(): FavoriteItem[] {
  if (typeof window === "undefined") return EMPTY_FAVORITES;
  try {
    const raw = localStorage.getItem(FAV_KEY) ?? "[]";
    if (raw !== cachedRawFavs) {
      cachedRawFavs = raw;
      cachedFavs = JSON.parse(raw) as FavoriteItem[];
    }
    return cachedFavs;
  } catch {
    return EMPTY_FAVORITES;
  }
}

export function subscribeFavorites(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("favs-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("favs-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

export function getServerFavoritesSnapshot(): FavoriteItem[] {
  return EMPTY_FAVORITES;
}

export function toggleFavorite(item: FavoriteItem): boolean {
  const favs = [...getFavorites()];
  const idx = favs.findIndex((f) => f.id === item.id && f.type === item.type);
  if (idx !== -1) {
    favs.splice(idx, 1);
    const nextRaw = JSON.stringify(favs);
    cachedRawFavs = nextRaw;
    cachedFavs = favs;
    localStorage.setItem(FAV_KEY, nextRaw);
    window.dispatchEvent(new Event("favs-changed"));
    return false;
  }
  favs.push(item);
  const nextRaw = JSON.stringify(favs);
  cachedRawFavs = nextRaw;
  cachedFavs = favs;
  localStorage.setItem(FAV_KEY, nextRaw);
  window.dispatchEvent(new Event("favs-changed"));
  return true;
}

export function isFavorite(id: string, type: FavoriteType): boolean {
  return getFavorites().some((f) => f.id === id && f.type === type);
}

// ─── Sidebar sections data ───────────────────────────────────────────────────
interface SidebarSection {
  label: string;
  icon?: React.ReactNode;
  emoji?: string;
  defaultOpen?: boolean;
  color?: string;
  items: { href: string; label: string; emoji?: string; badge?: string; exact?: boolean }[];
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
      { href: "/tier-lists",      label: "Тир-листи", exact: false, badge: "Нове" },
    ],
  },
  {
    label: "Футбол",
    icon: <SportIcon sportType="FOOTBALL" className="w-4 h-4" />,
    defaultOpen: true,
    color: "#22c55e",
    items: [
      { href: "/catalog/leagues?sport=FOOTBALL",               label: "Всі футбольні ліги", exact: true },
      { href: "/catalog/leagues/Premier%20League",             emoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", label: "Premier League",     exact: true },
      { href: "/catalog/leagues/La%20Liga",                    emoji: "🇪🇸", label: "La Liga",            exact: true },
      { href: "/catalog/leagues/Serie%20A",                    emoji: "🇮🇹", label: "Serie A",            exact: true },
      { href: "/catalog/leagues/Bundesliga",                   emoji: "🇩🇪", label: "Bundesliga",         exact: true },
      { href: "/catalog/leagues/Ligue%201",                    emoji: "🇫🇷", label: "Ligue 1",            exact: true },
    ],
  },
  {
    label: "Баскетбол",
    icon: <SportIcon sportType="BASKETBALL" className="w-4 h-4" />,
    defaultOpen: true,
    color: "#3b82f6",
    items: [
      { href: "/catalog/leagues?sport=BASKETBALL",             label: "Всі баскетбольні ліги", exact: true },
      { href: "/catalog/leagues/NBA",                          emoji: "🇺🇸", label: "NBA",                   exact: true },
      { href: "/catalog/leagues/EuroLeague",                   emoji: "🇪🇺", label: "EuroLeague",            exact: true },
    ],
  },
  {
    label: "Хокей",
    icon: <SportIcon sportType="HOCKEY" className="w-4 h-4" />,
    defaultOpen: true,
    color: "#06b6d4",
    items: [
      { href: "/catalog/leagues?sport=HOCKEY",                 label: "Всі хокейні ліги", exact: true },
      { href: "/catalog/leagues/NHL",                          emoji: "🇺🇸", label: "NHL",              exact: true },
      { href: "/catalog/leagues/SHL",                          emoji: "🇸🇪", label: "SHL",              exact: true },
    ],
  },
  {
    label: "Теніс",
    emoji: "🎾",
    defaultOpen: true,
    color: "#f59e0b",
    items: [
      { href: "/catalog/leagues?sport=TENNIS",                 label: "Всі тенісні ліги",  exact: true },
      { href: "/catalog/leagues/atp-tour",                     emoji: "🎾", label: "ATP Tour",           exact: true },
      { href: "/catalog/leagues/wta-tour",                     emoji: "🎾", label: "WTA Tour",           exact: true },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function useIsItemActive(item: SidebarSection["items"][0]) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [itemPath, itemQuery] = item.href.split("?");
  const currentQuery = searchParams.toString();
  const normalizedCurrent = currentQuery ? `${pathname}?${currentQuery}` : pathname;
  const normalizedItem    = itemQuery    ? `${itemPath}?${itemQuery}`     : itemPath;
  if (item.exact) return normalizedCurrent === normalizedItem;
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
            : "border-transparent text-white/45 hover:text-white hover:border-white/20 hover:bg-white/[0.03]"
          }
        `}
        style={{ "--accent": accentColor } as React.CSSProperties}
      >
        <span className="flex items-center gap-2.5 truncate">
          {item.emoji && <Twemoji emoji={item.emoji} className="w-[14px] h-[14px] shrink-0" />}
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge && <span className="text-[10px] opacity-60">{item.badge}</span>}
      </Link>
    </li>
  );
}

function CollapseSection({ section }: { section: SidebarSection }) {
  const [open, setOpen] = useState(section.defaultOpen ?? true);
  const accentColor = section.color ?? "#ee2e24";
  return (
    <div className="space-y-0.5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-white/30 hover:text-white/60 transition-colors rounded-lg hover:bg-white/4 group"
      >
        <span className="flex items-center gap-1.5">
          {section.icon && <span className="opacity-80 text-white/50">{section.icon}</span>}
          {section.label}
        </span>
        <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${open ? "" : "-rotate-90"}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-200 ${open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
        <ul className="flex flex-col border-l border-white/10 ml-3">
          {section.items.map((item) => (
            <SidebarLink key={item.href} item={item} accentColor={accentColor} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Favorites Section ────────────────────────────────────────────────────────
function FavoritesSection() {
  const favs = useSyncExternalStore(
    subscribeFavorites,
    getFavorites,
    getServerFavoritesSnapshot
  );
  const [open, setOpen] = useState(true);

  const removeFav = (item: FavoriteItem) => {
    toggleFavorite(item);
  };

  const teams   = favs.filter(f => f.type === "team");
  const players = favs.filter(f => f.type === "player");

  return (
    <div className="space-y-0.5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-[#f59e0b]/80 hover:text-[#f59e0b] transition-colors rounded-lg hover:bg-white/4 group"
      >
        <span className="flex items-center gap-1.5">
          <Star className="h-3 w-3" /> Обране
          {favs.length > 0 && (
            <span className="bg-[#f59e0b]/20 text-[#f59e0b] text-[9px] font-black px-1.5 py-0.5 rounded-full">
              {favs.length}
            </span>
          )}
        </span>
        <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${open ? "" : "-rotate-90"}`} />
      </button>

      <div className={`overflow-hidden transition-all duration-200 ${open ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}>
        {favs.length === 0 ? (
          <div className="mx-3 px-3 py-3 rounded-xl border border-dashed border-white/10 flex flex-col items-center gap-1.5 text-center">
            <Heart className="h-4 w-4 text-white/15" />
            <p className="text-[11px] text-white/25 leading-tight">Додайте команди або гравців до обраного</p>
          </div>
        ) : (
          <div className="ml-3 border-l border-white/10 overflow-y-auto max-h-[320px] scrollbar-thin">
            {teams.length > 0 && (
              <div>
                <p className="pl-3 pt-1 pb-0.5 text-[9px] font-black tracking-widest text-white/20 uppercase">Команди</p>
                {teams.map(f => (
                  <div key={f.id} className="flex items-center gap-1.5 pl-4 pr-2 py-1 hover:bg-white/5 rounded-r-md group">
                    <Link
                      href={`/catalog/teams/${f.slug || f.id}`}
                      className="flex items-center gap-1.5 flex-1 min-w-0 no-underline text-white/60 hover:text-white transition-colors text-xs truncate"
                    >
                      {f.logo ? (
                        <SportImage src={f.logo} alt={f.name} className="w-4 h-4 object-contain flex-shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded bg-white/10 flex items-center justify-center flex-shrink-0 text-[8px] font-black">{f.name[0]}</div>
                      )}
                      <span className="truncate">{f.name}</span>
                    </Link>
                    <button
                      onClick={() => removeFav(f)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-[#ee2e24]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {players.length > 0 && (
              <div>
                <p className="pl-3 pt-2 pb-0.5 text-[9px] font-black tracking-widest text-white/20 uppercase">Гравці</p>
                {players.map(f => (
                  <div key={f.id} className="flex items-center gap-1.5 pl-4 pr-2 py-1 hover:bg-white/5 rounded-r-md group">
                    <Link
                      href={f.teamId ? `/catalog/teams/${f.team?.slug || f.teamId}/players/${f.slug || f.id}` : "#"}
                      className="flex items-center gap-1.5 flex-1 min-w-0 no-underline text-white/60 hover:text-white transition-colors text-xs truncate"
                    >
                      <div className="w-4 h-4 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
                        <PlayerAvatar
                          src={f.logo}
                          alt={f.name}
                          seed={f.id}
                          className="w-full h-full object-cover"
                          iconClassName="w-2.5 h-2.5"
                        />
                      </div>
                      <span className="truncate">{f.name}</span>
                    </Link>
                    <button
                      onClick={() => removeFav(f)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-[#ee2e24]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
export function CatalogSidebar() {
  return (
    <aside className="sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto w-56 flex-shrink-0 hidden lg:flex flex-col gap-1 py-6 pr-4 border-r border-white/5 scrollbar-thin">

      {/* Favorites */}
      <Suspense fallback={null}>
        <FavoritesSection />
      </Suspense>

      <div className="border-t border-white/5 my-2 mx-3" />

      {/* Sections */}
      <Suspense fallback={null}>
        <div className="space-y-1">
          {SIDEBAR_SECTIONS.map((section) => (
            <CollapseSection key={section.label} section={section} />
          ))}
        </div>
      </Suspense>

      {/* Bottom links */}
      <div className="mt-auto pt-4 border-t border-white/5 px-3 space-y-1">
        <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-2">Каталог v1.0</p>
        <Link href="/" className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition-colors no-underline">
          <Home className="h-3 w-3" /> Головна
        </Link>
      </div>
    </aside>
  );
}
