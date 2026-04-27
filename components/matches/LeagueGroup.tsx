"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { League } from "@/lib/mock-data";
import { MatchRow } from "./MatchRow";
import { ChevronUp, ChevronDown, Pin, TableProperties } from "lucide-react";

interface LeagueGroupProps {
  league: League;
}

export function LeagueGroup({ league }: LeagueGroupProps) {
  const [expanded, setExpanded] = useState(true);
  const [pinned, setPinned] = useState(league.pinned ?? false);
  const liveMatches = league.matches.filter((m) => m.status === "live").length;

  return (
    <div className="border-b border-border/50">
      {/* League Header */}
      <div
        id={`league-${league.id}`}
        className="flex items-center gap-2 px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Flag */}
        <span className="text-base leading-none shrink-0">{league.flag}</span>

        {/* League Name */}
        <span className="text-[12px] font-bold tracking-wide text-foreground/80 flex-1 uppercase truncate">
          {league.country !== "UEFA"
            ? `${league.country.toUpperCase()}: ${league.name}`
            : league.name.toUpperCase()}
        </span>

        {/* Live badge */}
        {liveMatches > 0 && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-[#ee2e24] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] animate-pulse" />
            {liveMatches} LIVE
          </span>
        )}

        {/* Pin button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setPinned((p) => !p);
          }}
          className={cn(
            "p-1 rounded transition-colors shrink-0",
            pinned
              ? "text-[#ee2e24] opacity-100"
              : "text-foreground/30 opacity-0 group-hover:opacity-100 hover:text-foreground/60"
          )}
          title={pinned ? "Відкріпити" : "Закріпити"}
        >
          <Pin className="h-3 w-3" fill={pinned ? "currentColor" : "none"} />
        </button>

        {/* Table link */}
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 text-[11px] text-foreground/50 hover:text-[#ee2e24] transition-colors shrink-0 opacity-0 group-hover:opacity-100"
          title="Таблиця"
        >
          <TableProperties className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Таблиця</span>
          {liveMatches > 0 && (
            <span className="text-[#ee2e24] font-bold text-[10px]">Live</span>
          )}
        </button>

        {/* Expand/Collapse */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((e) => !e);
          }}
          className="text-foreground/40 hover:text-foreground transition-colors shrink-0"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Match Rows */}
      {expanded && (
        <div>
          {league.matches.map((match) => (
            <MatchRow key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
