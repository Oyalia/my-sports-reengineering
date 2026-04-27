"use client";

import { cn } from "@/lib/utils";
import { Activity } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/components/language-provider";

export function LiveTicker() {
  const { t } = useLang();

  // Ticker items use translation keys for team/league names
  const items = [
    { id: "t1", homeKey: "team.burnley",   awayKey: "team.mancity",    score: "0:1", minute: "56'", leagueKey: "league.epl",       leagueFlag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", isHot: true },
    { id: "t2", homeKey: "team.real",      awayKey: "team.barca",      score: "2:2", minute: "78'", leagueKey: "league.laliga",    leagueFlag: "🇪🇸",        isHot: true },
    { id: "t3", homeKey: "team.shakhtar",  awayKey: "team.dynamo",     score: "1:1", minute: "67'", leagueKey: "league.upl",       leagueFlag: "🇺🇦" },
    { id: "t4", homeKey: "team.inter",     awayKey: "team.mancity",    score: "0:0", minute: "34'", leagueKey: "league.ucl",       leagueFlag: "⭐" },
    { id: "t5", homeKey: "team.bvb",       awayKey: "team.rbleipzig",  score: "2:1", minute: "45'", leagueKey: "league.bundesliga",leagueFlag: "🇩🇪" },
    { id: "t6", homeKey: "team.psg",       awayKey: "team.marseille",  score: "3:1", minute: "89'", leagueKey: "league.ligue1",    leagueFlag: "🇫🇷" },
  ];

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
                <span className="text-sm">{match.leagueFlag}</span>
                <span className="text-white/60 text-[11px] font-medium">{t(match.leagueKey)}</span>
                <span className="text-white text-[12px] font-medium">{t(match.homeKey)}</span>
                <span className={cn(
                  "text-sm font-bold px-1.5 py-0.5 rounded",
                  match.isHot ? "text-[#ee2e24] bg-[#ee2e24]/10" : "text-white"
                )}>
                  {match.score}
                </span>
                <span className="text-white text-[12px] font-medium">{t(match.awayKey)}</span>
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
          {t("ticker.allMatches")}
        </Link>
      </div>
    </div>
  );
}
