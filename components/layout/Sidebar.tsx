"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { pinnedLeagues } from "@/lib/mock-data";
import { Pin, ChevronRight, Globe } from "lucide-react";

const countries = [
  { flag: "🇬🇧", name: "Англія" },
  { flag: "🇪🇸", name: "Іспанія" },
  { flag: "🇩🇪", name: "Німеччина" },
  { flag: "🇮🇹", name: "Італія" },
  { flag: "🇫🇷", name: "Франція" },
  { flag: "🇵🇹", name: "Португалія" },
  { flag: "🇳🇱", name: "Нідерланди" },
  { flag: "🇺🇦", name: "Україна" },
  { flag: "🇧🇪", name: "Бельгія" },
  { flag: "🇹🇷", name: "Туреччина" },
  { flag: "🇷🇺", name: "Росія" },
  { flag: "🇺🇸", name: "США" },
  { flag: "🌍", name: "Увесь Світ" },
];

export function Sidebar() {
  const [activeLeague, setActiveLeague] = useState<string | null>(null);

  return (
    <aside className="fs-sidebar hidden lg:flex flex-col w-[185px] shrink-0 border-r border-border/50">
      <ScrollArea className="flex-1">
        <div className="py-2">
          {/* Pinned Leagues */}
          <div className="px-3 py-2">
            <div className="flex items-center gap-2 mb-2">
              <Pin className="h-3.5 w-3.5 text-[#ee2e24]" />
              <span className="text-[11px] font-bold tracking-wider text-foreground/60 uppercase">
                Закріплені ліги
              </span>
            </div>
            <div className="space-y-0.5">
              {pinnedLeagues.map((league) => (
                <button
                  key={league.id}
                  id={`sidebar-league-${league.id}`}
                  onClick={() => setActiveLeague(league.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-[13px] transition-colors",
                    activeLeague === league.id
                      ? "bg-[#ee2e24]/10 text-[#ee2e24]"
                      : "text-foreground/80 hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="text-base leading-none shrink-0">{league.flag}</span>
                  <span className="truncate font-medium">{league.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border/50 my-2 mx-3" />

          {/* Countries */}
          <div className="px-3 py-2">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-3.5 w-3.5 text-foreground/50" />
              <span className="text-[11px] font-bold tracking-wider text-foreground/60 uppercase">
                Країни
              </span>
            </div>
            <div className="space-y-0.5">
              {countries.map((country) => (
                <button
                  key={country.name}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-[13px] transition-colors text-foreground/80 hover:bg-muted hover:text-foreground group"
                >
                  <span className="text-base leading-none shrink-0">{country.flag}</span>
                  <span className="truncate font-medium flex-1">{country.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
