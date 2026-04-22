"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Star,
  Circle,
  Volleyball,
  Snowflake,
  ChevronDown,
} from "lucide-react";

const sports = [
  { id: "favorites", label: "ОБРАНЕ", badge: "0", icon: Star },
  { id: "football", label: "ФУТБОЛ", icon: Circle },
  { id: "basketball", label: "БАСКЕТБОЛ", icon: Circle },
  { id: "tennis", label: "ТЕНІС", icon: Circle },
  { id: "hockey", label: "ХОКЕЙ", icon: Snowflake },
  { id: "volleyball", label: "ВОЛЕЙБОЛ", icon: Volleyball },
  { id: "handball", label: "ГАНДБОЛ", icon: Circle },
  { id: "snooker", label: "СНУКЕР", icon: Circle },
  { id: "more", label: "БІЛЬШЕ", icon: ChevronDown },
];

// Sport emoji icons
const sportEmoji: Record<string, string> = {
  favorites: "⭐",
  football: "⚽",
  basketball: "🏀",
  tennis: "🎾",
  hockey: "🏒",
  volleyball: "🏐",
  handball: "🤾",
  snooker: "🎱",
  more: "⋯",
};

export function SportsNav() {
  const [active, setActive] = useState("football");

  return (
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
              <span className="text-base leading-none">{sportEmoji[sport.id]}</span>
              <span className="tracking-wide">{sport.label}</span>
              {sport.badge !== undefined && (
                <span
                  className={cn(
                    "ml-0.5 text-xs font-bold rounded px-1",
                    active === sport.id
                      ? "text-[#ee2e24]"
                      : "text-foreground/50"
                  )}
                >
                  {sport.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </ScrollArea>
    </nav>
  );
}
