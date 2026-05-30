import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ScheduleMatch } from "@/lib/schedule";
import { formatKickoff } from "@/lib/schedule";

// ─── Score / Status chip ──────────────────────────────────────────
function ScoreChip({ match }: { match: ScheduleMatch }) {
  const isLive     = match.status === "LIVE" || match.status === "HALFTIME";
  const isFinished = match.status === "FINISHED";

  if (isFinished) {
    return (
      <span className="text-sm font-bold tabular-nums text-white/90 w-12 text-center">
        {match.homeScore ?? 0}:{match.awayScore ?? 0}
      </span>
    );
  }
  if (isLive) {
    return (
      <div className="flex flex-col items-center w-16">
        <span className="text-sm font-bold text-[#ee2e24] tabular-nums leading-none">
          {match.homeScore ?? 0}:{match.awayScore ?? 0}
        </span>
        <span className="text-[10px] text-[#ee2e24] font-bold flex items-center gap-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] animate-pulse inline-block" />
          {match.minute ?? "LIVE"}′
        </span>
      </div>
    );
  }
  if (match.status === "CANCELLED" || match.status === "POSTPONED") {
    return <span className="text-[10px] text-white/30 font-bold uppercase">{match.status === "CANCELLED" ? "Скасовано" : "Перенос"}</span>;
  }
  // SCHEDULED
  return <span className="text-xs font-semibold text-white/50 tabular-nums w-12 text-center">{formatKickoff(match.startTime)}</span>;
}

// ─── MatchResultCard — full card with logos ────────────────────────
export function MatchResultCard({ match }: { match: ScheduleMatch }) {
  const isLive     = match.status === "LIVE" || match.status === "HALFTIME";
  const isFinished = match.status === "FINISHED";
  const homeWon = isFinished && (match.homeScore ?? 0) > (match.awayScore ?? 0);
  const awayWon = isFinished && (match.awayScore ?? 0) > (match.homeScore ?? 0);

  return (
    <Link href={`/matches/${match.id}`}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 no-underline",
        "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12]",
        isLive && "border-[#ee2e24]/20 bg-[#ee2e24]/[0.03]"
      )}
    >
      {/* Home team */}
      <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
        <span className={cn("text-sm font-semibold truncate text-right", homeWon ? "text-white" : "text-white/70")}>
          {match.homeTeam.shortName ?? match.homeTeam.name}
        </span>
        {/* Logo placeholder */}
        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/50 shrink-0">
          {match.homeTeam.name.charAt(0)}
        </div>
      </div>

      {/* Score / Time */}
      <div className="flex flex-col items-center shrink-0 min-w-[56px]">
        <ScoreChip match={match} />
      </div>

      {/* Away team */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/50 shrink-0">
          {match.awayTeam.name.charAt(0)}
        </div>
        <span className={cn("text-sm font-semibold truncate", awayWon ? "text-white" : "text-white/70")}>
          {match.awayTeam.shortName ?? match.awayTeam.name}
        </span>
      </div>

      {/* Arrow */}
      <svg className="h-4 w-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

// ─── ScheduleMatchRow — compact list row with link ────────────────
export function ScheduleMatchRow({ match }: { match: ScheduleMatch }) {
  const isLive = match.status === "LIVE" || match.status === "HALFTIME";
  const isFinished = match.status === "FINISHED";
  const homeWon = isFinished && (match.homeScore ?? 0) > (match.awayScore ?? 0);
  const awayWon = isFinished && (match.awayScore ?? 0) > (match.homeScore ?? 0);

  return (
    <Link href={`/matches/${match.id}`}
      className={cn(
        "flex items-center gap-3 px-5 py-2.5 no-underline",
        "border-b border-white/[0.04] last:border-0",
        "hover:bg-white/[0.04] transition-colors",
        isLive && "bg-[#ee2e24]/[0.03]"
      )}
    >
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className={cn("text-[13px] font-semibold truncate", homeWon ? "text-white" : "text-white/80")}>
          {match.homeTeam.name}
        </p>
        <p className={cn("text-[13px] font-semibold truncate", awayWon ? "text-white" : "text-white/80")}>
          {match.awayTeam.name}
        </p>
      </div>
      <ScoreChip match={match} />
    </Link>
  );
}

// ─── ScheduleLeagueHeader ─────────────────────────────────────────
export function ScheduleLeagueHeader({ name, country }: { name: string; country: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-white/[0.02] border-b border-white/[0.06]">
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-wider">{country}</p>
        <p className="text-sm font-bold text-white/85">{name}</p>
      </div>
    </div>
  );
}
