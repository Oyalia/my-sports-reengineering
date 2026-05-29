import { cn } from "@/lib/utils";
import type { ScheduleMatch } from "@/lib/schedule";
import { formatKickoff } from "@/lib/schedule";

// ─── Status badge ─────────────────────────────────────────────────
function StatusBadge({ match }: { match: ScheduleMatch }) {
  const isLive     = match.status === "LIVE" || match.status === "HALFTIME";
  const isFinished = match.status === "FINISHED";

  if (isFinished) {
    const hs = match.homeScore ?? 0;
    const as_ = match.awayScore ?? 0;
    return (
      <span className="text-sm font-bold tabular-nums text-white/80 w-12 text-center">
        {hs}:{as_}
      </span>
    );
  }

  if (isLive) {
    return (
      <div className="flex items-center gap-1 w-16 justify-center">
        <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] animate-pulse" />
        <span className="text-sm font-bold text-[#ee2e24] tabular-nums">
          {match.homeScore ?? 0}:{match.awayScore ?? 0}
        </span>
        {match.minute && (
          <span className="text-[10px] text-[#ee2e24] font-bold">{match.minute}'</span>
        )}
      </div>
    );
  }

  // SCHEDULED / POSTPONED / CANCELLED
  return (
    <span className={cn(
      "text-xs font-semibold tabular-nums w-12 text-center",
      match.status === "CANCELLED" || match.status === "POSTPONED"
        ? "text-white/30 line-through"
        : "text-white/50"
    )}>
      {formatKickoff(match.startTime)}
    </span>
  );
}

// ─── Single match row ─────────────────────────────────────────────
export function ScheduleMatchRow({ match }: { match: ScheduleMatch }) {
  const isLive = match.status === "LIVE" || match.status === "HALFTIME";

  return (
    <div className={cn(
      "flex items-center gap-3 px-5 py-2.5",
      "border-b border-white/[0.04] last:border-0",
      "hover:bg-white/[0.03] transition-colors cursor-pointer",
      isLive && "bg-[#ee2e24]/[0.03]"
    )}>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-[13px] font-medium text-white/85 truncate">
          {match.homeTeam.name}
        </p>
        <p className="text-[13px] font-medium text-white/85 truncate">
          {match.awayTeam.name}
        </p>
      </div>
      <StatusBadge match={match} />
    </div>
  );
}

// ─── League group header ──────────────────────────────────────────
export function ScheduleLeagueHeader({
  name,
  country,
}: {
  name: string;
  country: string;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white/[0.02] border-b border-white/[0.06]">
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-wider">{country}</p>
        <p className="text-sm font-bold text-white/90">{name}</p>
      </div>
    </div>
  );
}
