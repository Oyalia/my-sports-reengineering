"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { SportImage } from "@/components/catalog/SportImage";
import { EventBadge } from "./MatchPrimitives";
import type { MatchDetailData, MatchDetailEvent } from "./types";

interface MatchHeaderProps {
  match: MatchDetailData;
  flashEvent: MatchDetailEvent | null;
  scoreChanged: "HOME" | "AWAY" | null;
}

function getFlashRingClass(flashEvent: MatchDetailEvent | null, side: "HOME" | "AWAY"): string {
  if (flashEvent?.team !== side) return "hover:scale-110 hover:border-white/30";
  if (flashEvent.type === "GOAL") return "scale-125 border-[#10b981] shadow-[0_0_40px_#10b981]";
  if (flashEvent.type === "YELLOW_CARD") return "scale-110 border-yellow-400 shadow-[0_0_30px_#facc15]";
  if (flashEvent.type === "RED_CARD") return "scale-110 border-red-600 shadow-[0_0_30px_#dc2626]";
  if (flashEvent.type === "SUBSTITUTION") return "scale-110 border-[#3b82f6] shadow-[0_0_30px_#3b82f6]";
  return "hover:scale-110 hover:border-white/30";
}

export function MatchHeader({ match, flashEvent, scoreChanged }: MatchHeaderProps) {
  const isLive = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";
  const homeHref = `/catalog/teams/${match.homeTeam.slug || match.homeTeam.id}`;
  const awayHref = `/catalog/teams/${match.awayTeam.slug || match.awayTeam.id}`;

  return (
    <div className="relative overflow-hidden pt-8 pb-10 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-[#001e28] to-[#00131b] z-0" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent z-0 opacity-50" />

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8 text-xs text-white/50 bg-white/5 w-fit mx-auto px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md shadow-lg">
          {match.league.country && (
            <Twemoji emoji={getCountryEmoji(match.league.country)} className="w-3.5 h-3.5" />
          )}
          <span className="font-bold tracking-wide uppercase">{match.league.name}</span>
          {match.round && (
            <>
              <span>·</span>
              <span className="text-white/40">{match.round}</span>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-6 md:gap-12 relative z-10 max-w-3xl mx-auto">
          <div className="flex-1 text-center space-y-4 relative">
            <Link
              href={homeHref}
              className={cn(
                "w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-all duration-500 no-underline",
                getFlashRingClass(flashEvent, "HOME")
              )}
            >
              {match.homeTeam.logo ? (
                <SportImage
                  src={match.homeTeam.logo}
                  alt={match.homeTeam.name}
                  className="w-full h-full object-contain drop-shadow-lg"
                />
              ) : (
                match.homeTeam.name.charAt(0)
              )}
            </Link>
            <Link
              href={homeHref}
              className="block text-base md:text-xl font-black text-white leading-tight tracking-wide hover:text-[#ee2e24] transition-colors no-underline"
            >
              {match.homeTeam.name}
            </Link>
            {flashEvent?.team === "HOME" && (
              <div className="absolute top-0 md:top-4 right-0 md:-right-8 z-50 pointer-events-none">
                <EventBadge event={flashEvent} />
              </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-center shrink-0 min-w-[120px]">
            {isLive ? (
              <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                <div className="flex items-center gap-2 mb-2 px-3 py-1 bg-[#ee2e24]/10 rounded-full border border-[#ee2e24]/20">
                  <span className="w-2 h-2 rounded-full bg-[#ee2e24] animate-pulse shadow-[0_0_8px_#ee2e24]" />
                  <span className="text-[#ee2e24] text-xs font-black tracking-widest">
                    {match.minute ? `${match.minute}′ LIVE` : "LIVE"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg transition-transform duration-500",
                      scoreChanged === "HOME" ? "text-[#ee2e24] scale-150 animate-bounce" : ""
                    )}
                  >
                    {match.homeScore ?? 0}
                  </span>
                  <span className="text-white/30 text-5xl md:text-6xl mx-1 font-black">:</span>
                  <span
                    className={cn(
                      "text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg transition-transform duration-500",
                      scoreChanged === "AWAY" ? "text-blue-500 scale-150 animate-bounce" : ""
                    )}
                  >
                    {match.awayScore ?? 0}
                  </span>
                </div>
              </div>
            ) : isFinished ? (
              <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-black mb-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                  Завершено
                </span>
                <p className="text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg">
                  {match.homeScore}
                  <span className="text-white/30 mx-2">-</span>
                  {match.awayScore}
                </p>
              </div>
            ) : (
              <div className="text-center bg-black/30 px-6 py-5 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                <p className="text-xl font-black text-white/40 mb-2 uppercase tracking-widest">vs</p>
                <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                  <p className="text-lg text-white font-bold tabular-nums">
                    {new Date(match.startTime).toLocaleTimeString("uk-UA", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-xs text-white/40 font-bold mt-1 tabular-nums">
                    {new Date(match.startTime).toLocaleDateString("uk-UA", {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 text-center space-y-4 relative">
            <Link
              href={awayHref}
              className={cn(
                "w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-all duration-500 no-underline",
                getFlashRingClass(flashEvent, "AWAY")
              )}
            >
              {match.awayTeam.logo ? (
                <SportImage
                  src={match.awayTeam.logo}
                  alt={match.awayTeam.name}
                  className="w-full h-full object-contain drop-shadow-lg"
                />
              ) : (
                match.awayTeam.name.charAt(0)
              )}
            </Link>
            <Link
              href={awayHref}
              className="block text-base md:text-xl font-black text-white leading-tight tracking-wide hover:text-blue-400 transition-colors no-underline"
            >
              {match.awayTeam.name}
            </Link>
            {flashEvent?.team === "AWAY" && (
              <div className="absolute top-0 md:top-4 left-0 md:-left-8 z-50 pointer-events-none">
                <EventBadge event={flashEvent} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
