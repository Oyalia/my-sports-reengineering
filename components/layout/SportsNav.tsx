"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity } from "lucide-react";
import { useLang } from "@/components/language-provider";

export function SportsNav({ showPageSwitcher = false }: { showPageSwitcher?: boolean }) {
  const [active, setActive] = useState("football");
  const pathname = usePathname();
  const { t } = useLang();

  const isNews    = pathname === "/" || pathname === "/news";
  const isMatches = pathname?.startsWith("/matches");

  const sports = [
    { id: "favorites",  key: "sports.favorites",  badge: "0", emoji: "⭐" },
    { id: "football",   key: "sports.football",              emoji: "⚽" },
    { id: "basketball", key: "sports.basketball",            emoji: "🏀" },
    { id: "tennis",     key: "sports.tennis",                emoji: "🎾" },
    { id: "hockey",     key: "sports.hockey",                emoji: "🏒" },
    { id: "volleyball", key: "sports.volleyball",            emoji: "🏐" },
    { id: "handball",   key: "sports.handball",              emoji: "🤾" },
    { id: "snooker",    key: "sports.snooker",               emoji: "🎱" },
    { id: "more",       key: "sports.more",                  emoji: "⋯" },
  ];

  return (
    <div className="sticky top-14 z-40">
      {/* ── Page switcher (News ↔ Matches) ─────────────── */}
      {showPageSwitcher && (
        <div className="fs-sports-nav border-b border-border/50 bg-card">
          <div className="max-w-screen-2xl mx-auto px-4 flex items-center gap-0">
            <Link
              href="/"
              id="nav-news"
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap",
                isNews
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-foreground/60 border-transparent hover:text-foreground hover:border-border"
              )}
            >
              📰 {t("nav.news")}
            </Link>
            <Link
              href="/matches"
              id="nav-matches"
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap",
                isMatches
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-foreground/60 border-transparent hover:text-foreground hover:border-border"
              )}
            >
              <Activity className="h-4 w-4" />
              {t("nav.matches")}
            </Link>

            <div className="h-5 w-px bg-border mx-2" />

            <Link href="/matches?sport=football"   className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors">⚽</Link>
            <Link href="/matches?sport=basketball" className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors">🏀</Link>
            <Link href="/matches?sport=tennis"     className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors">🎾</Link>
            <Link href="/matches?sport=hockey"     className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors">🏒</Link>
          </div>
        </div>
      )}

      {/* ── Sport tabs ────────────────────────────────── */}
      {!showPageSwitcher && (
        <nav className="fs-sports-nav border-b border-border/50">
          <ScrollArea className="w-full" type="scroll">
            <div className="flex items-center min-w-max px-2">
              {sports.map((sport) => (
                <button
                  key={sport.id}
                  id={`sport-nav-${sport.id}`}
                  onClick={() => setActive(sport.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-3 text-xs font-bold whitespace-nowrap",
                    "transition-colors duration-150 relative border-b-2",
                    active === sport.id
                      ? "text-[#ee2e24] border-[#ee2e24]"
                      : "text-foreground/70 hover:text-foreground border-transparent hover:border-border"
                  )}
                >
                  <span className="text-base leading-none">{sport.emoji}</span>
                  <span className="tracking-wide">{t(sport.key)}</span>
                  {sport.badge !== undefined && (
                    <span className={cn(
                      "ml-0.5 text-xs font-bold rounded px-1",
                      active === sport.id ? "text-[#ee2e24]" : "text-foreground/50"
                    )}>
                      {sport.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </nav>
      )}
    </div>
  );
}
