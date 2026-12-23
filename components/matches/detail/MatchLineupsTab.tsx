"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { SportImage } from "@/components/catalog/SportImage";
import type { MatchDetailData, MatchDetailEvent, MatchDetailPlayer } from "./types";

interface FormationSplit {
  starters: MatchDetailPlayer[];
  subs: MatchDetailPlayer[];
  formation: string;
  lines: MatchDetailPlayer[][];
}

function splitFormation(players: readonly MatchDetailPlayer[]): FormationSplit {
  const gks = players.filter((p) => p.position === "GOALKEEPER");
  const defs = players.filter((p) => p.position === "DEFENDER");
  const mids = players.filter((p) => p.position === "MIDFIELDER");
  const fwds = players.filter((p) => p.position === "FORWARD");
  const others = players.filter(
    (p) => !["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"].includes(p.position)
  );

  const starters: MatchDetailPlayer[] = [];
  const subs: MatchDetailPlayer[] = [];

  const take = (arr: MatchDetailPlayer[], count: number) => {
    starters.push(...arr.slice(0, count));
    subs.push(...arr.slice(count));
  };

  take(gks, 1);
  take(defs, 4);
  take(mids, 3);
  take(fwds, 3);
  subs.push(...others);

  while (starters.length < 11 && subs.length > 0) {
    const promoted = subs.shift();
    if (promoted) starters.push(promoted);
  }

  return {
    starters,
    subs,
    formation: `${starters.filter((p) => p.position === "DEFENDER").length}-${starters.filter((p) => p.position === "MIDFIELDER").length}-${starters.filter((p) => p.position === "FORWARD").length}`,
    lines: [
      starters.filter((p) => p.position === "GOALKEEPER"),
      starters.filter((p) => p.position === "DEFENDER"),
      starters.filter((p) => p.position === "MIDFIELDER"),
      starters.filter((p) => p.position === "FORWARD"),
    ].filter((line) => line.length > 0),
  };
}

function PlayerEventIcons({
  events,
  playerName,
}: {
  events: readonly MatchDetailEvent[];
  playerName: string;
}) {
  const goals = events.filter(
    (e) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.playerName === playerName
  ).length;
  const yellows = events.filter(
    (e) => e.type === "YELLOW_CARD" && e.playerName === playerName
  ).length;
  const reds = events.filter((e) => e.type === "RED_CARD" && e.playerName === playerName).length;
  const subOut = events.some((e) => e.type === "SUBSTITUTION" && e.playerName === playerName);
  const subIn = events.some((e) => e.type === "SUBSTITUTION" && e.player2Name === playerName);

  if (goals === 0 && yellows === 0 && reds === 0 && !subIn && !subOut) return null;

  return (
    <div className="flex items-center gap-0.5">
      {subIn && <span title="Вийшов на заміну" className="text-[#10b981] text-[10px] font-black mr-0.5">↑</span>}
      {subOut && <span title="Пішов на заміну" className="text-red-400 text-[10px] font-black mr-0.5">↓</span>}
      {Array.from({ length: goals }).map((_, i) => (
        <span key={`g-${i}`} title="Гол" className="text-[10px]">⚽</span>
      ))}
      {Array.from({ length: yellows }).map((_, i) => (
        <span key={`y-${i}`} title="Жовта картка" className="w-1.5 h-2 bg-yellow-400 rounded-[1px] inline-block" />
      ))}
      {Array.from({ length: reds }).map((_, i) => (
        <span key={`r-${i}`} title="Червона картка" className="w-1.5 h-2 bg-red-600 rounded-[1px] inline-block" />
      ))}
    </div>
  );
}

function PlayerRatingBadge({
  match,
  player,
}: {
  match: MatchDetailData;
  player: MatchDetailPlayer;
}) {
  if (match.status === "SCHEDULED") return null;
  const seed = player.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  let rating = 6.0 + (seed % 15) / 10;

  const goals = match.events.filter(
    (e) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.playerName === player.name
  ).length;
  const assists = match.events.filter(
    (e) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.player2Name === player.name
  ).length;
  const yellows = match.events.filter(
    (e) => e.type === "YELLOW_CARD" && e.playerName === player.name
  ).length;
  const reds = match.events.filter(
    (e) => e.type === "RED_CARD" && e.playerName === player.name
  ).length;

  rating = Math.max(4.0, Math.min(10.0, rating + goals * 0.8 + assists * 0.5 - yellows * 0.3 - reds * 1.5));

  const colorClass =
    rating >= 8.5
      ? "bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/30"
      : rating >= 7.5
      ? "bg-[#3b82f6]/20 text-[#3b82f6] border border-[#3b82f6]/30"
      : rating >= 6.5
      ? "bg-white/10 text-white border border-white/10"
      : rating < 5.5
      ? "bg-[#ee2e24]/20 text-[#ee2e24] border border-[#ee2e24]/30"
      : "bg-white/10 text-white/60";

  return (
    <div className={cn("px-1.5 py-0.5 rounded text-[10px] font-black shrink-0", colorClass)}>
      {rating.toFixed(1)}
    </div>
  );
}

export function LineupsTab({ match }: { match: MatchDetailData }) {
  if (!match.homeTeam.players.length || !match.awayTeam.players.length) {
    return <p className="text-white/30 text-sm text-center py-4">Склади команд недоступні</p>;
  }

  const isScheduled = match.status === "SCHEDULED";
  const home = splitFormation(match.homeTeam.players);
  const away = splitFormation(match.awayTeam.players);

  const playerHref = (player: MatchDetailPlayer, isAway: boolean) => {
    const teamKey = isAway
      ? match.awayTeam.slug || match.awayTeam.id
      : match.homeTeam.slug || match.homeTeam.id;
    return `/catalog/teams/${teamKey}/players/${player.slug || player.id}`;
  };

  const renderPitchPlayer = (p: MatchDetailPlayer, color: string, isAway: boolean) => (
    <Link
      key={p.id}
      href={playerHref(p, isAway)}
      title={p.name}
      className="flex flex-col items-center group no-underline relative z-10 w-12 hover:scale-110 transition-transform"
    >
      <div className="relative">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-white/20 shadow-lg"
          style={{ backgroundColor: color }}
        >
          {p.shirtNumber}
        </div>
        <div className="absolute top-0 -right-6 pointer-events-none drop-shadow-md">
          <PlayerEventIcons events={match.events} playerName={p.name} />
        </div>
      </div>
      <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded mt-1 truncate max-w-[48px]">
        {p.name.split(" ").pop()}
      </span>
    </Link>
  );

  const renderPlayerList = (players: readonly MatchDetailPlayer[], isAway: boolean) => (
    <div className="space-y-1">
      {players.map((p) => (
        <Link
          key={p.id}
          href={playerHref(p, isAway)}
          className={cn(
            "flex items-center gap-3 py-1.5 px-2 hover:bg-white/5 rounded-lg no-underline transition-colors",
            isAway && "flex-row-reverse text-right"
          )}
        >
          <span className="w-6 text-center text-xs font-black text-white/30">{p.shirtNumber}</span>
          <div className="w-8 h-8 rounded-full bg-white/10 shrink-0 overflow-hidden">
            <PlayerAvatar
              src={p.image}
              alt={p.name}
              seed={p.id}
              className="w-full h-full object-cover"
              iconClassName="w-4 h-4"
            />
          </div>
          <div className={cn("flex-1", isAway && "text-right")}>
            <div className={cn("flex items-center gap-1.5", isAway && "justify-end")}>
              {!isAway && <PlayerRatingBadge match={match} player={p} />}
              {!isAway && <PlayerEventIcons events={match.events} playerName={p.name} />}
              <p className="text-sm font-bold text-white">{p.name}</p>
              {isAway && <PlayerEventIcons events={match.events} playerName={p.name} />}
              {isAway && <PlayerRatingBadge match={match} player={p} />}
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">{p.position}</p>
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl border border-white/5 bg-[#1b5e20] p-4 relative overflow-hidden h-[600px] sm:h-[700px] flex flex-col justify-between">
        <div className="absolute inset-4 border-2 border-white/30" />
        <div className="absolute top-1/2 left-4 right-4 h-px bg-white/30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-white/30 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/50 rounded-full" />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-t-0 border-white/30" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-b-0 border-white/30" />

        <div className="h-1/2 flex flex-col justify-between pt-8 pb-4 relative z-10">
          {away.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p) => renderPitchPlayer(p, "#3b82f6", true))}
            </div>
          ))}
          <div className="absolute top-2 left-2 text-white/50 font-black text-xl opacity-40">
            {away.formation}
          </div>
        </div>

        <div className="h-1/2 flex flex-col-reverse justify-between pb-8 pt-4 relative z-10">
          {home.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p) => renderPitchPlayer(p, "#ee2e24", false))}
            </div>
          ))}
          <div className="absolute bottom-2 left-2 text-white/50 font-black text-xl opacity-40">
            {home.formation}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { team: match.homeTeam, split: home, isAway: false },
          { team: match.awayTeam, split: away, isAway: true },
        ].map(({ team, split, isAway }) => (
          <div key={team.id} className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
            <div className={cn("flex items-center gap-3 mb-4", isAway && "justify-end")}>
              {!isAway && team.logo && (
                <SportImage src={team.logo} alt={team.name} className="w-6 h-6 rounded-full object-cover" />
              )}
              <h3 className="text-sm font-bold text-white">{team.name}</h3>
              {isAway && team.logo && (
                <SportImage src={team.logo} alt={team.name} className="w-6 h-6 rounded-full object-cover" />
              )}
            </div>
            <h4 className={cn("text-xs font-bold text-white/50 uppercase tracking-widest mb-3 border-b border-white/5 pb-2", isAway && "text-right")}>
              {isScheduled ? "Ймовірний склад" : "Стартовий склад"}
            </h4>
            {renderPlayerList(split.starters, isAway)}
            <h4 className={cn("text-xs font-bold text-white/50 uppercase tracking-widest mt-6 mb-3 border-b border-white/5 pb-2", isAway && "text-right")}>
              {isScheduled ? "Ймовірні запасні" : "Запасні"}
            </h4>
            {renderPlayerList(split.subs, isAway)}
          </div>
        ))}
      </div>
    </div>
  );
}
