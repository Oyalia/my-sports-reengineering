"use client";

import { cn } from "@/lib/utils";
import { Activity, Flag } from "lucide-react";
import Link from "next/link";

export interface TickerMatch {
  id: string;
  home: string;
  away: string;
  score: string;
  minute: string;
  league: string;
  isHot: boolean;
}

export function LiveTicker({ matches = [] }: { matches?: TickerMatch[] }) {
  // Hardcoded fallback values
  const defaultItems = [
    { id: "t1", home: "Бернлі",   away: "Ман Сіті",    score: "0:1", minute: "56'", league: "АПЛ",       isHot: true },
    { id: "t2", home: "Реал",      away: "Барса",      score: "2:2", minute: "78'", league: "Ла Ліга",    isHot: true },
    { id: "t3", home: "Шахтар",  away: "Динамо",     score: "1:1", minute: "67'", league: "УПЛ" },
    { id: "t4", home: "Інтер",     away: "Ман Сіті",    score: "0:0", minute: "34'", league: "ЛЧ" },
    { id: "t5", home: "БВБ",       away: "РБ Лейпциг",  score: "2:1", minute: "45'", league: "Бундесліга" },
    { id: "t6", home: "ПСЖ",       away: "Марсель",  score: "3:1", minute: "89'", league: "Ліга 1" },
  ];

  const items = matches.length > 0 ? matches : defaultItems;

  return (
    <div className="bg-[#001e28] border-b border-white/10 overflow-hidden">
      <div className="flex items-center">
        {/* LIVE label */}
        <div className="flex items-center gap-2 px-4 py-2 bg-[#ee2e24] shrink-0">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="text-white text-[11px] font-bold tracking-wider uppercase">Live</span>
        </div>

        {/* Scrolling scores */}
        <div className="flex overflow-hidden flex-1">
          <div className="flex animate-[ticker_30s_linear_infinite] gap-0">
            {[...items, ...items].map((match, i) => (
              <div
                key={`${match.id}-${i}`}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 border-r border-white/10 shrink-0 cursor-pointer",
                  "hover:bg-white/5 transition-colors group"
                )}
              >
                <Flag className="h-3 w-3 text-white/40" />
                <span className="text-white/60 text-[11px] font-medium">{match.league}</span>
                <span className="text-white text-[12px] font-medium">{match.home}</span>
                <span className={cn(
                  "text-sm font-bold px-1.5 py-0.5 rounded",
                  match.isHot ? "text-[#ee2e24] bg-[#ee2e24]/10" : "text-white"
                )}>
                  {match.score}
                </span>
                <span className="text-white text-[12px] font-medium">{match.away}</span>
                <span className="text-[#ee2e24] text-[11px] font-bold">{match.minute}</span>
              </div>
            ))}
          </div>
        </div>

        {/* All matches link */}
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
