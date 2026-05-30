import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { getMatchById } from "@/actions/catalog";
import { ChevronLeft, Trophy } from "lucide-react";
import { MatchDetailClient } from "./MatchDetailClient";
import { notFound } from "next/navigation";

// ─── Match Header ─────────────────────────────────────────────────
function MatchHeader({ match }: { match: any }) {
  const isLive     = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";

  return (
    <div className="bg-gradient-to-b from-[#001e28] to-[#00131b] border-b border-white/5 pt-4 pb-6 px-4">
      {/* League + date */}
      <div className="flex items-center gap-2 mb-5 text-xs text-white/40">
        <span>{match.league.countryCode ? match.league.countryCode : "🌍"}</span>
        <span className="font-semibold">{match.league.name}</span>
        {match.round && <><span>·</span><span>{match.round}</span></>}
      </div>

      {/* Teams + score */}
      <div className="flex items-center justify-between gap-4">
        {/* Home */}
        <div className="flex-1 text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl font-black text-white mx-auto overflow-hidden">
            {match.homeTeam.logo ? (
              <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-full h-full object-cover" />
            ) : (
              match.homeTeam.name.charAt(0)
            )}
          </div>
          <p className="text-sm font-bold text-white leading-tight">{match.homeTeam.name}</p>
        </div>

        {/* Score / Time */}
        <div className="flex flex-col items-center shrink-0 gap-1.5">
          {isLive ? (
            <>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-[#ee2e24] animate-pulse" />
                <span className="text-[#ee2e24] text-xs font-black">{match.minute}′ LIVE</span>
              </div>
              <p className="text-5xl font-black text-white tabular-nums">
                {match.homeScore}:{match.awayScore}
              </p>
            </>
          ) : isFinished ? (
            <>
              <p className="text-5xl font-black text-white tabular-nums">
                {match.homeScore}:{match.awayScore}
              </p>
              <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Завершено</span>
            </>
          ) : (
            <div className="text-center">
              <p className="text-3xl font-black text-white/40">vs</p>
              <p className="text-sm text-white/50 font-bold mt-1">
                {new Date(match.startTime).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p className="text-xs text-white/30 font-semibold mt-1">
                {new Date(match.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit" })}
              </p>
            </div>
          )}
        </div>

        {/* Away */}
        <div className="flex-1 text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl font-black text-white mx-auto overflow-hidden">
            {match.awayTeam.logo ? (
              <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-full h-full object-cover" />
            ) : (
              match.awayTeam.name.charAt(0)
            )}
          </div>
          <p className="text-sm font-bold text-white leading-tight">{match.awayTeam.name}</p>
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
