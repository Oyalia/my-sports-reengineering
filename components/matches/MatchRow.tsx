"use client";

import { cn } from "@/lib/utils";
import type { Match } from "@/lib/mock-data";
import { Star, Tv2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { useLang } from "@/components/language-provider";

interface MatchRowProps {
  match: Match;
}

function StatusDisplay({ match }: { match: Match }) {
  const { t } = useLang();
  if (match.status === "live") {
    return (
      <div className="flex flex-col items-center w-10 shrink-0">
        <span className="text-[#ee2e24] text-xs font-bold leading-none">
          {match.minute}&apos;
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] animate-pulse mt-0.5" />
      </div>
    );
  }
  if (match.status === "halftime") {
    return (
      <div className="w-10 shrink-0 text-center">
        <span className="text-[#ee2e24] text-[10px] font-bold">{t("match.halftime")}</span>
      </div>
    );
  }
  if (match.status === "finished") {
    return (
      <div className="w-10 shrink-0 text-center">
        <span className="text-foreground/40 text-xs font-medium">{t("match.finished")}</span>
      </div>
    );
  }
  return (
    <div className="w-10 shrink-0 text-center">
      <span className="text-foreground/60 text-xs font-medium">{match.time}</span>
    </div>
  );
}

function ScoreDisplay({ match }: { match: Match }) {
  if (match.homeScore === null || match.awayScore === null) {
    return (
      <div className="w-8 text-center">
        <span className="text-foreground/30 text-sm">-</span>
      </div>
    );
  }

  const isLive = match.status === "live";
  return (
    <div className="w-8 flex flex-col items-center gap-0.5">
      <span
        className={cn(
          "text-xs font-bold leading-none",
          isLive && match.isLiveHighlight ? "text-[#ee2e24]" : "text-foreground"
        )}
      >
        {match.homeScore}
      </span>
      <span
        className={cn(
          "text-xs font-bold leading-none",
          isLive && match.isLiveHighlight ? "text-[#ee2e24]" : "text-foreground"
        )}
      >
        {match.awayScore}
      </span>
    </div>
  );
}

export function MatchRow({ match }: MatchRowProps) {
  return (
    <div
      id={`match-${match.id}`}
      className={cn(
        "flex items-center gap-2 px-3 py-0 border-b border-border/40 transition-colors cursor-pointer group",
        "hover:bg-muted/50",
        match.status === "live" && "hover:bg-[#ee2e24]/5"
      )}
    >
      {/* Favorite star */}
      <button className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-foreground/40 hover:text-yellow-500">
        <Star className="h-3.5 w-3.5" />
      </button>

      {/* Time/Status */}
      <StatusDisplay match={match} />

      {/* Teams column */}
      <div className="flex flex-col gap-0.5 flex-1 min-w-0 py-1.5">
        <div className="flex items-center gap-2">
          <TeamLogo
            teamId={match.homeTeam.id}
            teamName={match.homeTeam.name}
            size={18}
          />
          <span
            className={cn(
              "text-[13px] truncate leading-tight",
              match.status === "finished" && match.homeScore !== null && match.awayScore !== null
                ? match.homeScore > match.awayScore
                  ? "font-bold text-foreground"
                  : "text-foreground/60"
                : "text-foreground"
            )}
          >
            {match.homeTeam.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <TeamLogo
            teamId={match.awayTeam.id}
            teamName={match.awayTeam.name}
            size={18}
          />
          <span
            className={cn(
              "text-[13px] truncate leading-tight",
              match.status === "finished" && match.homeScore !== null && match.awayScore !== null
                ? match.awayScore > match.homeScore
                  ? "font-bold text-foreground"
                  : "text-foreground/60"
                : "text-foreground"
            )}
          >
            {match.awayTeam.name}
          </span>
        </div>
      </div>

      {/* Score */}
      <ScoreDisplay match={match} />

      {/* Action buttons */}
      <div className="flex items-center gap-1 shrink-0">
        <button className="opacity-0 group-hover:opacity-70 transition-opacity p-1 hover:opacity-100">
          <Tv2 className="h-3.5 w-3.5 text-foreground/50" />
        </button>
        <button className="opacity-0 group-hover:opacity-70 transition-opacity p-1 hover:opacity-100">
          <Users className="h-3.5 w-3.5 text-foreground/50" />
        </button>
        {match.status !== "finished" && (
          <MatchBetBadge />
        )}
      </div>
    </div>
  );
}

function MatchBetBadge() {
  const { t } = useLang();
  return (
    <Badge
      variant="outline"
      className="text-[10px] font-bold px-1.5 py-0 h-5 border-orange-500 text-orange-500 bg-orange-500/10 hover:bg-orange-500/20 cursor-pointer transition-colors"
    >
      {t("match.bet")}
    </Badge>
  );
}

