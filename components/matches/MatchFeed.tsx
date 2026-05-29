"use client";

import { leaguesData } from "@/lib/mock-data";
import { LeagueGroup } from "./LeagueGroup";
import { FilterBar } from "./FilterBar";
import { Info } from "lucide-react";

export function MatchFeed() {
  return (
    <div className="flex flex-col min-h-0 flex-1">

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
