"use client";

import { liveTickerScores } from "@/lib/news-data";
import { cn } from "@/lib/utils";
import { Activity } from "lucide-react";
import Link from "next/link";

export function LiveTicker() {
  return (
    <div className="bg-[#001e28] border-b border-white/10 overflow-hidden">
      <div className="flex items-center">
        {/* Label */}
        <div className="flex items-center gap-2 px-4 py-2 bg-[#ee2e24] shrink-0">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="text-white text-[11px] font-bold tracking-wider uppercase">Live</span>
        </div>

        {/* Scrolling scores */}
        <div className="flex overflow-hidden flex-1">
          <div className="flex animate-[ticker_30s_linear_infinite] gap-0">
            {[...liveTickerScores, ...liveTickerScores].map((match, i) => (
              <div
                key={`${match.id}-${i}`}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 border-r border-white/10 shrink-0 cursor-pointer",
                  "hover:bg-white/5 transition-colors group"
                )}
              >
                <span className="text-sm">{match.leagueFlag}</span>
                <span className="text-white/60 text-[11px] font-medium">{match.league}</span>
                <span className="text-white text-[12px] font-medium">{match.homeTeam}</span>
                <span
                  className={cn(
                    "text-sm font-bold px-1.5 py-0.5 rounded",
                    match.isHot
                      ? "text-[#ee2e24] bg-[#ee2e24]/10"
                      : "text-white"
                  )}
                >
                  {match.score}
                </span>
                <span className="text-white text-[12px] font-medium">{match.awayTeam}</span>
                <span className="text-[#ee2e24] text-[11px] font-bold">{match.minute}</span>
              </div>
            ))}
          </div>
        </div>

        {/* All scores link */}
        <Link
          href="/matches"
          className="px-4 py-2 text-[11px] font-bold text-[#ee2e24] hover:text-white transition-colors shrink-0 whitespace-nowrap border-l border-white/10"
        >
          Усі матчі →
        </Link>
      </div>
    </div>
  );
}
