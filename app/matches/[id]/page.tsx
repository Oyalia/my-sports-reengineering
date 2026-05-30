import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { getMatchById } from "@/actions/catalog";
import { ChevronLeft, Trophy } from "lucide-react";
import { MatchDetailClient } from "./MatchDetailClient";
import { notFound } from "next/navigation";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";

export const dynamic = 'force-dynamic';

// ─── Match Header ─────────────────────────────────────────────────
function MatchHeader({ match }: { match: any }) {
  const isLive     = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";

  return (
    <div className="relative overflow-hidden pt-8 pb-10 px-4">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#001e28] to-[#00131b] z-0" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent z-0 opacity-50" />
      
      <div className="relative z-10 max-w-4xl mx-auto">
        {/* League + date */}
        <div className="flex items-center justify-center gap-2 mb-8 text-xs text-white/50 bg-white/5 w-fit mx-auto px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md shadow-lg">
          {match.league.country && <Twemoji emoji={getCountryEmoji(match.league.country)} className="w-3.5 h-3.5" />}
          <span className="font-bold tracking-wide uppercase">{match.league.name}</span>
          {match.round && <><span>·</span><span className="text-white/40">{match.round}</span></>}
        </div>

      {/* Teams + score */}
      <div className="flex items-center justify-between gap-6 md:gap-12 relative z-10 max-w-3xl mx-auto">
        {/* Home */}
        <div className="flex-1 text-center space-y-4">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-transform hover:scale-105">
            {match.homeTeam.logo ? (
              <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-full h-full object-contain drop-shadow-lg" />
            ) : (
              match.homeTeam.name.charAt(0)
            )}
          </div>
          <p className="text-base md:text-xl font-black text-white leading-tight tracking-wide">{match.homeTeam.name}</p>
        </div>

        {/* Score / Time */}
        <div className="flex flex-col items-center justify-center shrink-0 min-w-[120px]">
          {isLive ? (
            <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-2 mb-2 px-3 py-1 bg-[#ee2e24]/10 rounded-full border border-[#ee2e24]/20">
                <span className="w-2 h-2 rounded-full bg-[#ee2e24] animate-pulse shadow-[0_0_8px_#ee2e24]" />
                <span className="text-[#ee2e24] text-xs font-black tracking-widest">{match.minute ? `${match.minute}′ LIVE` : 'LIVE'}</span>
              </div>
              <p className="text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg">
                {match.homeScore ?? 0}<span className="text-white/30 mx-2">:</span>{match.awayScore ?? 0}
              </p>
            </div>
          ) : isFinished ? (
            <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-black mb-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">Завершено</span>
              <p className="text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg">
                {match.homeScore}<span className="text-white/30 mx-2">-</span>{match.awayScore}
              </p>
            </div>
          ) : (
            <div className="text-center bg-black/30 px-6 py-5 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
              <p className="text-xl font-black text-white/40 mb-2 uppercase tracking-widest">vs</p>
              <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                <p className="text-lg text-white font-bold tabular-nums">
                  {new Date(match.startTime).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="text-xs text-white/40 font-bold mt-1 tabular-nums">
                  {new Date(match.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit" })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Away */}
        <div className="flex-1 text-center space-y-4">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-transform hover:scale-105">
            {match.awayTeam.logo ? (
              <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-full h-full object-contain drop-shadow-lg" />
            ) : (
              match.awayTeam.name.charAt(0)
            )}
          </div>
          <p className="text-base md:text-xl font-black text-white leading-tight tracking-wide">{match.awayTeam.name}</p>
        </div>
      </div>
      </div>
    </div>
  );
}

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await getMatchById(id);
  
  if (!res.success || !res.data) {
    return (
      <div className="min-h-screen bg-[#00131b] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <Trophy className="h-12 w-12 text-white/10" />
          <p className="text-white/40">Матч не знайдено</p>
          <Link href="/matches" className="text-[#ee2e24] text-sm hover:underline">← До розкладу</Link>
        </div>
      </div>
    );
  }

  const match = res.data;

  return (
    <div className="min-h-screen bg-[#00131b] flex flex-col">
      <Header />

      {/* Back */}
      <div className="max-w-3xl mx-auto w-full px-4 pt-4">
        <Link href="/matches" className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors no-underline mb-2">
          <ChevronLeft className="h-4 w-4" /> До розкладу
        </Link>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        {/* Match header */}
        <MatchHeader match={match} />

        {/* Client Tabs Component */}
        <MatchDetailClient match={match} />
      </div>
    </div>
  );
}
