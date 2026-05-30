"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { pinnedLeagues, sportsMenu } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronRight, Pin, Globe, Star, Activity, Award, Crosshair, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const sportIcons: Record<string, React.ElementType> = {
  favorites: Star, football: Award, basketball: Activity,
  tennis: Crosshair, hockey: Activity, volleyball: Activity,
  handball: Activity, snooker: Activity, more: MoreHorizontal,
};

export function MatchesSidebar({ activeSport }: { activeSport: string }) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const setSport = (id: string) => {
    const p = new URLSearchParams(searchParams.toString());
    if (id !== "football") p.set("sport", id.toUpperCase());
    else p.delete("sport");
    router.push(`${pathname}?${p.toString()}`);
  };

  return (
    <aside className="sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto w-56 flex-shrink-0 hidden lg:flex flex-col gap-1 py-6 pr-4 border-r border-white/5 scrollbar-thin">
      <div className="flex-1 space-y-1">
        <div className="space-y-1">
          <p className="px-4 pt-1 pb-2 text-[10px] font-bold text-white/25 uppercase tracking-widest">Вид спорту</p>
          {sportsMenu.map(s => {
            const Icon = sportIcons[s.id] ?? Activity;
            const isActive = activeSport === s.id || (s.id === "football" && !activeSport);
            return (
              <button key={s.id} onClick={() => setSport(s.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-all border-l-2",
                  isActive
                    ? "text-white bg-[#ee2e24]/10 border-[#ee2e24]"
                    : "text-white/55 hover:text-white hover:bg-white/5 border-transparent"
                )}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{s.label}</span>
                {s.count !== undefined && <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded font-bold">{s.count}</span>}
              </button>
            );
          })}

          <div className="border-t border-white/[0.06] mx-4 my-2" />

          <div className="flex items-center gap-2 px-4 pb-1">
            <Pin className="h-3 w-3 text-[#ee2e24]" />
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest">Закріплені ліги</p>
          </div>
          {pinnedLeagues.map(league => {
            const isActive = searchParams.get("league") === league.id;
            return (
              <button key={league.id} 
                onClick={() => {
                  const p = new URLSearchParams(searchParams.toString());
                  if (isActive) p.delete("league");
                  else p.set("league", league.id);
                  router.push(`${pathname}?${p.toString()}`);
                }}
                className={cn(
                  "w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors group",
                  isActive ? "text-white bg-white/10" : "text-white/55 hover:text-white hover:bg-white/5"
                )}
              >
                <span className="text-base leading-none shrink-0">{league.flag}</span>
                <span className="truncate font-medium flex-1 text-left">{league.name}</span>
                <ChevronRight className={cn("h-3.5 w-3.5 transition-opacity shrink-0", isActive ? "opacity-100 text-[#ee2e24]" : "opacity-0 group-hover:opacity-40")} />
              </button>
            );
          })}

          <div className="border-t border-white/[0.06] mx-4 my-2" />

          <div className="flex items-center gap-2 px-4 pb-1">
            <Globe className="h-3 w-3 text-white/25" />
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest">Країни</p>
          </div>
          {[
            { name: "Англія", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
            { name: "Іспанія", flag: "🇪🇸" },
            { name: "Німеччина", flag: "🇩🇪" },
            { name: "Італія", flag: "🇮🇹" },
            { name: "Франція", flag: "🇫🇷" },
            { name: "Україна", flag: "🇺🇦" },
            { name: "Португалія", flag: "🇵🇹" },
            { name: "Нідерланди", flag: "🇳🇱" }
          ].map(c => (
            <button key={c.name} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-white/55 hover:text-white hover:bg-white/5 transition-colors group text-left">
              <span className="text-base leading-none shrink-0">{c.flag}</span>
              <span className="flex-1 truncate font-medium">{c.name}</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-40 transition-opacity shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
