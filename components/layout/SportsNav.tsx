"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Star, FileText, Award, Crosshair, MoreHorizontal } from "lucide-react";

export function SportsNav({ showPageSwitcher = false }: { showPageSwitcher?: boolean }) {
  const [active, setActive] = useState("football");
  const pathname = usePathname();

  const isNews    = pathname === "/" || pathname === "/news";
  const isMatches = pathname?.startsWith("/matches");

  const sports = [
    { id: "favorites",  label: "ОБРАНЕ",  badge: "0", icon: Star },
    { id: "football",   label: "ФУТБОЛ",              icon: Award },
    { id: "basketball", label: "БАСКЕТБОЛ",            icon: Activity },
    { id: "tennis",     label: "ТЕНІС",                icon: Crosshair },
    { id: "hockey",     label: "ХОКЕЙ",                icon: Activity },
    { id: "volleyball", label: "ВОЛЕЙБОЛ",            icon: Activity },
    { id: "handball",   label: "ГАНДБОЛ",              icon: Activity },
    { id: "snooker",    label: "СНУКЕР",               icon: Activity },
    { id: "more",       label: "БІЛЬШЕ",                  icon: MoreHorizontal },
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
              <FileText className="h-4 w-4" /> Новини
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
              Live матчі
            </Link>

            <div className="h-5 w-px bg-border mx-2" />

            <Link href="/matches?sport=football"   className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors"><Award className="h-3.5 w-3.5" /></Link>
            <Link href="/matches?sport=basketball" className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors"><Activity className="h-3.5 w-3.5" /></Link>
            <Link href="/matches?sport=tennis"     className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors"><Crosshair className="h-3.5 w-3.5" /></Link>
            <Link href="/matches?sport=hockey"     className="px-3 py-2.5 text-xs text-foreground/50 hover:text-foreground transition-colors"><Activity className="h-3.5 w-3.5" /></Link>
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
                  <sport.icon className={cn("h-4 w-4", active === sport.id ? "text-[#ee2e24]" : "text-foreground/50")} />
                  <span className="tracking-wide">{sport.label}</span>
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
