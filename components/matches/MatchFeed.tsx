"use client";

import { leaguesData } from "@/lib/mock-data";
import { LeagueGroup } from "./LeagueGroup";
import { FilterBar } from "./FilterBar";
import { Info } from "lucide-react";

export function MatchFeed() {
  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* Responsible gambling notice */}
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/20 border-b border-border/50">
        <Info className="h-3.5 w-3.5 text-foreground/40 shrink-0" />
        <p className="text-[11px] text-foreground/50">
          18+ Участь в азартних іграх може викликати ігрову залежність. Дотримуйтесь правил
          відповідальної гри.
        </p>
      </div>

      {/* Filter bar */}
      <FilterBar />

      {/* League groups */}
      <div className="flex-1 overflow-auto">
        {leaguesData.map((league) => (
          <LeagueGroup key={league.id} league={league} />
        ))}
      </div>
    </div>
  );
}
