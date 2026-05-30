"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Goal, Zap, TrendingUp, MessageCircle
} from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";

// ─── Helpers ─────────────────────────────────────────────────────
function FormBadge({ char }: { char: string }) {
  const bg = char === "W" ? "bg-green-500" : char === "D" ? "bg-yellow-500" : "bg-red-600";
  const label = char === "W" ? "П" : char === "D" ? "Н" : "П";
  return <span className={`${bg} text-white text-[9px] font-black w-5 h-5 rounded-sm flex items-center justify-center`}>{label}</span>;
}

function StatBar({ label, home, away, homePercent = 50 }: { label: string; home: number | string; away: number | string; homePercent?: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-white min-w-[32px] text-left">{home}</span>
        <span className="text-white/40 text-[11px] flex-1 text-center">{label}</span>
        <span className="text-white min-w-[32px] text-right">{away}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden flex">
        <div className="bg-[#ee2e24] rounded-l-full transition-all duration-500" style={{ width: `${homePercent}%` }} />
        <div className="bg-blue-500 rounded-r-full flex-1" />
      </div>
    </div>
  );
}

function EventIcon({ type }: { type: string }) {
  if (type === "GOAL" || type === "PENALTY_SCORED") return <SportIcon sportType="FOOTBALL" className="w-4 h-4 inline-block align-middle" />;
  if (type === "OWN_GOAL") return <SportIcon sportType="FOOTBALL" className="w-4 h-4 inline-block align-middle text-[#ee2e24]" />;
  if (type === "YELLOW_CARD") return <span className="w-3.5 h-4 bg-yellow-400 rounded-sm inline-block align-middle" />;
  if (type === "RED_CARD")    return <span className="w-3.5 h-4 bg-red-600 rounded-sm inline-block align-middle" />;
  if (type === "SUBSTITUTION") return <span className="text-base">🔄</span>;
  return <span>•</span>;
}

// ─── Tab Components ───────────────────────────────────────────────

function OverviewTab({ match }: { match: any }) {
  return (
    <div className="space-y-6">
      {/* Score Summary */}
      {match.status === "FINISHED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 text-center">
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Кінцевий результат</p>
          <div className="flex justify-center gap-6 items-center text-xl font-black text-white">
            <span>{match.homeTeam.name}</span>
            <span className="text-3xl text-[#ee2e24]">{match.homeScore} - {match.awayScore}</span>
            <span>{match.awayTeam.name}</span>
          </div>
        </div>
      )}

      {/* Events timeline */}
      {match.status !== "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest">Хронологія подій</h3>
          </div>
          {!match.events || match.events.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Подій ще немає</p>
          ) : (
            <div className="p-0">
              {match.events.map((ev: any, i: number) => {
                const isAway = ev.team === "AWAY";
                return (
                  <div key={ev.id} className={cn("flex items-center group hover:bg-white/[0.02] transition-colors border-b border-white/[0.02] last:border-0", isAway && "flex-row-reverse")}>
                    {/* Team Side */}
                    <div className={cn("flex-1 p-4 flex items-center gap-3", isAway && "justify-end flex-row-reverse")}>
                      <div className={cn("text-left", isAway && "text-right")}>
                        <p className="text-sm font-bold text-white">{ev.playerName}</p>
                        {ev.player2Name && (
                          <p className="text-xs text-white/40 mt-0.5">
                            {ev.type === "GOAL" || ev.type === "PENALTY_SCORED" ? `Асист: ${ev.player2Name}` :
                             ev.type === "SUBSTITUTION" ? `↑ ${ev.player2Name}` : ev.player2Name}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Center Minute & Icon */}
                    <div className="w-16 shrink-0 flex flex-col items-center justify-center relative py-2">
                      <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-white/5 group-hover:bg-white/10" />
                      <span className="text-xs text-white/60 font-black tabular-nums bg-[#001018] z-10 py-1">{ev.minute}′</span>
                      <div className="z-10 bg-[#001018] p-1 rounded-full border border-white/10 mt-1 shadow-sm">
                        <EventIcon type={ev.type} />
                      </div>
                    </div>

                    {/* Empty Side */}
                    <div className="flex-1" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {match.status === "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-10 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10">
            <span className="text-2xl">⏳</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Матч ще не розпочався</h3>
          <p className="text-white/40 text-sm max-w-sm">Слідкуйте за оновленнями. Хронологія подій та статистика з'являться після початку гри.</p>
        </div>
      )}

      {/* Match info */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Інформація про матч</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {match.venue     && <div><p className="text-white/40 text-xs mb-0.5">Стадіон</p><p className="text-white font-medium">{match.venue}</p></div>}
          {match.referee   && <div><p className="text-white/40 text-xs mb-0.5">Арбітр</p><p className="text-white font-medium">{match.referee}</p></div>}
          {match.attendance && <div><p className="text-white/40 text-xs mb-0.5">Глядачів</p><p className="text-white font-medium">{match.attendance.toLocaleString("uk-UA")}</p></div>}
          {match.round     && <div><p className="text-white/40 text-xs mb-0.5">Тур</p><p className="text-white font-medium">{match.round}</p></div>}
        </div>
      </div>
    </div>
  );
}

function StatsTab({ match }: { match: any }) {
  if (!match.result?.extendedStats) {
    return <p className="text-white/30 text-sm text-center py-4">Статистика недоступна</p>;
  }

  const stats = match.result.extendedStats;
  const labels: Record<string, string> = {
    possession: "Володіння м'ячем",
    shots: "Удари",
    shotsOnTarget: "Удари в ціль",
    corners: "Кутові",
    fouls: "Фоли",
    offsides: "Офсайди",
    passAccuracy: "Точність передач",
  };

  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-[#ee2e24]">{match.homeTeam.shortName || match.homeTeam.name}</span>
        <span className="text-xs text-white/40 uppercase tracking-widest">Статистика</span>
        <span className="text-sm font-bold text-blue-400">{match.awayTeam.shortName || match.awayTeam.name}</span>
      </div>
      {Object.entries(stats).map(([key, val]: [string, any]) => {
        if (!Array.isArray(val) || val.length < 2) return null;
        const total = val[0] + val[1];
        const percent = total > 0 ? Math.round((val[0] / total) * 100) : 50;
        const homeVal = key === 'possession' || key === 'passAccuracy' ? `${val[0]}%` : val[0];
        const awayVal = key === 'possession' || key === 'passAccuracy' ? `${val[1]}%` : val[1];
        return (
          <StatBar key={key} label={labels[key] || key} home={homeVal} away={awayVal} homePercent={percent} />
        );
      })}
    </div>
  );
}

function TableTab({ match }: { match: any }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
      <div className="px-5 py-3 border-b border-white/5">
        <h3 className="text-sm font-bold text-white">
          {match.league.name} — {match.season?.name}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-white/30 uppercase tracking-wider border-b border-white/5">
              <th className="px-3 py-2 text-left w-8">#</th>
              <th className="px-3 py-2 text-left">Команда</th>
              <th className="px-2 py-2 text-center">І</th>
              <th className="px-2 py-2 text-center">П</th>
              <th className="px-2 py-2 text-center">Н</th>
              <th className="px-2 py-2 text-center">П</th>
              <th className="px-2 py-2 text-center">ГР</th>
              <th className="px-3 py-2 text-center font-bold text-white/60">О</th>
              <th className="px-3 py-2 text-left hidden sm:table-cell">Форма</th>
            </tr>
          </thead>
          <tbody>
            {match.standings.map((row: any) => {
              const isHighlighted = row.team.name === match.homeTeam.name || row.team.name === match.awayTeam.name;
              return (
                <tr key={row.id} className={cn(
                  "border-b border-white/[0.04] transition-colors",
                  isHighlighted ? "bg-[#ee2e24]/[0.07]" : "hover:bg-white/[0.02]"
                )}>
                  <td className="px-3 py-2.5 text-white/40 font-bold text-xs">{row.position}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn("font-semibold", isHighlighted ? "text-white" : "text-white/80")}>
                      {row.team.shortName || row.team.name}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.played}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.won}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.drawn}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.lost}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                  <td className="px-3 py-2.5 text-center font-black text-white">{row.points}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">
                    <div className="flex gap-0.5">
                      {(row.form || "").split("").map((c: string, j: number) => <FormBadge key={j} char={c} />)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function H2HTab({ match }: { match: any }) {
  const homeWins = match.h2h.filter((m: any) => m.homeTeamId === match.homeTeam.id ? m.homeScore > m.awayScore : m.awayScore > m.homeScore).length;
  const awayWins = match.h2h.filter((m: any) => m.homeTeamId === match.awayTeam.id ? m.homeScore > m.awayScore : m.awayScore > m.homeScore).length;
  const draws = match.h2h.length - homeWins - awayWins;

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-6 text-center">Особисті зустрічі H2H</h3>
        
        <div className="flex items-center justify-between mb-8 max-w-sm mx-auto">
          <div className="text-center flex-1">
            <p className="text-4xl font-black text-[#ee2e24]">{homeWins}</p>
            <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">{match.homeTeam.shortName || match.homeTeam.name}</p>
          </div>
          <div className="text-center w-16">
            <p className="text-2xl font-black text-white/30">{draws}</p>
            <p className="text-[10px] uppercase font-bold text-white/20 mt-1">Нічиї</p>
          </div>
          <div className="text-center flex-1">
            <p className="text-4xl font-black text-blue-500">{awayWins}</p>
            <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">{match.awayTeam.shortName || match.awayTeam.name}</p>
          </div>
        </div>

        <div className="space-y-0">
          {match.h2h.map((m: any) => {
            const isHome = m.homeTeamId === match.homeTeam.id;
            const homeWon = m.homeScore > m.awayScore;
            const awayWon = m.awayScore > m.homeScore;
            return (
              <a key={m.id} href={`/matches/${m.id}`} className="group flex items-center gap-3 py-3 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] -mx-5 px-5 transition-colors no-underline">
                <span className="text-white/30 text-xs w-16 shrink-0 tabular-nums">
                  {new Date(m.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit" })}
                </span>
                
                <div className="flex-1 flex items-center justify-end gap-2">
                  <span className={cn("truncate text-sm font-semibold transition-colors", homeWon ? "text-white" : "text-white/60 group-hover:text-white/80")}>
                    {m.homeTeam.name}
                  </span>
                </div>

                <div className="px-2 py-0.5 rounded bg-white/5 border border-white/10 shrink-0 min-w-[48px] text-center">
                  <span className="font-black text-white tabular-nums text-sm">
                    {m.homeScore} - {m.awayScore}
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-start gap-2">
                  <span className={cn("truncate text-sm font-semibold transition-colors", awayWon ? "text-white" : "text-white/60 group-hover:text-white/80")}>
                    {m.awayTeam.name}
                  </span>
                </div>
              </a>
            );
          })}
          {match.h2h.length === 0 && <p className="text-center text-white/30 text-sm py-8">Немає історії зустрічей</p>}
        </div>
      </div>
    </div>
  );
}

function LineupsTab({ match }: { match: any }) {
  if (!match.homeTeam.players?.length || !match.awayTeam.players?.length) {
    return <p className="text-white/30 text-sm text-center py-4">Склади команд недоступні</p>;
  }

  const getStarters = (players: any[]) => {
    const gks = players.filter(p => p.position === 'GOALKEEPER');
    const defs = players.filter(p => p.position === 'DEFENDER');
    const mids = players.filter(p => p.position === 'MIDFIELDER');
    const fwds = players.filter(p => p.position === 'FORWARD');
    const others = players.filter(p => !['GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD'].includes(p.position));

    const starters: any[] = [];
    const subs: any[] = [];

    const take = (arr: any[], count: number) => {
      starters.push(...arr.slice(0, count));
      subs.push(...arr.slice(count));
    };

    take(gks, 1);
    take(defs, 4);
    take(mids, 3);
    take(fwds, 3);
    subs.push(...others);

    // Fill to 11 if needed
    while(starters.length < 11 && subs.length > 0) {
      starters.push(subs.shift());
    }

    return { 
      starters, 
      subs, 
      formation: `${starters.filter(p => p.position === 'DEFENDER').length}-${starters.filter(p => p.position === 'MIDFIELDER').length}-${starters.filter(p => p.position === 'FORWARD').length}`,
      lines: [
        starters.filter(p => p.position === 'GOALKEEPER'),
        starters.filter(p => p.position === 'DEFENDER'),
        starters.filter(p => p.position === 'MIDFIELDER'),
        starters.filter(p => p.position === 'FORWARD'),
      ].filter(line => line.length > 0)
    };
  };

  const isScheduled = match.status === "SCHEDULED";
  
  const home = getStarters(match.homeTeam.players);
  const away = getStarters(match.awayTeam.players);

  const renderPlayerList = (players: any[], isAway: boolean) => (
    <div className="space-y-1">
      {players.map((p: any) => (
        <a key={p.id} href={`/catalog/teams/${isAway ? match.awayTeam.id : match.homeTeam.id}/players/${p.id}`} className={cn("flex items-center gap-3 py-1.5 px-2 hover:bg-white/5 rounded-lg no-underline transition-colors", isAway && "flex-row-reverse text-right")}>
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
            <p className="text-sm font-bold text-white">{p.name}</p>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">{p.position}</p>
          </div>
        </a>
      ))}
    </div>
  );

  const renderPitchPlayer = (p: any, color: string) => (
    <a href={`/catalog/teams/${p.teamId}/players/${p.id}`} title={p.name} className="flex flex-col items-center group no-underline relative z-10 w-12 hover:scale-110 transition-transform">
      <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-white/20 shadow-lg" style={{ backgroundColor: color }}>
        {p.shirtNumber}
      </div>
      <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded mt-1 truncate max-w-[48px]">{p.name.split(' ').pop()}</span>
    </a>
  );

  return (
    <div className="space-y-6">
      {/* Formation Graphics */}
      <div className="glass-card rounded-2xl border border-white/5 bg-[#1b5e20] p-4 relative overflow-hidden h-[600px] sm:h-[700px] flex flex-col justify-between">
        {/* Pitch lines */}
        <div className="absolute inset-4 border-2 border-white/30" />
        <div className="absolute top-1/2 left-4 right-4 h-px bg-white/30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-white/30 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/50 rounded-full" />
        
        {/* Penalty areas */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-t-0 border-white/30" />
        <div className="absolute top-28 left-1/2 -translate-x-1/2 w-16 h-8 border-2 border-t-0 border-white/30 rounded-b-full" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-b-0 border-white/30" />
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-16 h-8 border-2 border-b-0 border-white/30 rounded-t-full" />

        {/* Away Team (Top) */}
        <div className="h-1/2 flex flex-col justify-between pt-8 pb-4 relative z-10">
          {away.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p: any) => renderPitchPlayer(p, "#3b82f6"))}
            </div>
          ))}
          <div className="absolute top-2 left-2 text-white/50 font-black text-xl opacity-40">{away.formation}</div>
        </div>

        {/* Home Team (Bottom) */}
        <div className="h-1/2 flex flex-col-reverse justify-between pb-8 pt-4 relative z-10">
          {home.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p: any) => renderPitchPlayer(p, "#ee2e24"))}
            </div>
          ))}
          <div className="absolute bottom-2 left-2 text-white/50 font-black text-xl opacity-40">{home.formation}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Home */}
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 bg-white/10 rounded-full overflow-hidden shrink-0">
               {match.homeTeam.logo ? <img src={match.homeTeam.logo} alt="" className="w-full h-full object-cover"/> : null}
            </div>
            <h3 className="text-sm font-bold text-white">{match.homeTeam.name}</h3>
          </div>
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3 border-b border-white/5 pb-2">
            {isScheduled ? "Ймовірний склад" : "Стартовий склад"}
          </h4>
          {renderPlayerList(home.starters, false)}
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mt-6 mb-3 border-b border-white/5 pb-2">
            {isScheduled ? "Ймовірні запасні" : "Запасні"}
          </h4>
          {renderPlayerList(home.subs, false)}
        </div>

        {/* Away */}
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-end gap-3 mb-4">
            <h3 className="text-sm font-bold text-white">{match.awayTeam.name}</h3>
            <div className="w-6 h-6 bg-white/10 rounded-full overflow-hidden shrink-0">
               {match.awayTeam.logo ? <img src={match.awayTeam.logo} alt="" className="w-full h-full object-cover"/> : null}
            </div>
          </div>
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3 border-b border-white/5 pb-2 text-right">
            {isScheduled ? "Ймовірний склад" : "Стартовий склад"}
          </h4>
          {renderPlayerList(away.starters, true)}
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mt-6 mb-3 border-b border-white/5 pb-2 text-right">
            {isScheduled ? "Ймовірні запасні" : "Запасні"}
          </h4>
          {renderPlayerList(away.subs, true)}
        </div>
      </div>
    </div>
  );
}

function NewsTab({ match }: { match: any }) {
  // Mock news since we don't store it in DB for matches yet
  const news = [
    { id: 1, title: `Тренер ${match.homeTeam.name} прокоментував підготовку до матчу`, time: "2 години тому", source: "Sport.ua" },
    { id: 2, title: `Ключовий гравець ${match.awayTeam.name} може пропустити гру через травму`, time: "5 годин тому", source: "Football.ua" },
    { id: 3, title: `Історія протистоянь: хто вийде переможцем?`, time: "1 день тому", source: "MySports" },
  ];

  return (
    <div className="space-y-4">
      {news.map(n => (
        <a key={n.id} href="#" className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 block hover:bg-white/[0.04] transition-colors no-underline group">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#ee2e24]">{n.source}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="text-xs text-white/40">{n.time}</span>
          </div>
          <h3 className="text-white font-bold text-base group-hover:text-[#ee2e24] transition-colors">{n.title}</h3>
        </a>
      ))}
    </div>
  );
}

function PredictionTab({ match }: { match: any }) {
  const [userPick, setUserPick] = useState<"home" | "draw" | "away" | null>(null);
  const [voted, setVoted] = useState(false);

  const isFinished = match.status === "FINISHED";

  const handleVote = (pick: "home" | "draw" | "away", pickLabel: string) => {
    setUserPick(pick);
    setVoted(true);
    
    // Save to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem("userPredictions") || "[]");
      existing.unshift({
        matchId: match.id,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        pick,
        pickLabel,
        timestamp: Date.now()
      });
      localStorage.setItem("userPredictions", JSON.stringify(existing.slice(0, 10)));
    } catch(e) {}
  };

  // Generate deterministic prediction based on standings diff
  const homeStanding = match.standings.find((s: any) => s.team.name === match.homeTeam.name);
  const awayStanding = match.standings.find((s: any) => s.team.name === match.awayTeam.name);
  
  let homeChance = 38, drawChance = 30, awayChance = 32;
  let domLabel = "Рівні суперники";
  let domTeam = "equal";
  
  if (isFinished) {
    const homeWon = match.homeScore > match.awayScore;
    const awayWon = match.awayScore > match.homeScore;
    
    if (homeWon) {
      homeChance = 78; drawChance = 15; awayChance = 7;
      domLabel = `Фактичний переможець: ${match.homeTeam.name}`;
      domTeam = "home";
    } else if (awayWon) {
      homeChance = 9; drawChance = 21; awayChance = 70;
      domLabel = `Фактичний переможець: ${match.awayTeam.name}`;
      domTeam = "away";
    } else {
      homeChance = 25; drawChance = 55; awayChance = 20;
      domLabel = `Матч завершився внічию`;
      domTeam = "equal";
    }
  } else if (homeStanding && awayStanding) {
    const diff = awayStanding.position - homeStanding.position; // positive means home is better
    if (diff > 5) { homeChance = 65; drawChance = 20; awayChance = 15; domLabel = `Домінант: ${match.homeTeam.name}`; domTeam = "home"; }
    else if (diff < -5) { homeChance = 15; drawChance = 20; awayChance = 65; domLabel = `Домінант: ${match.awayTeam.name}`; domTeam = "away"; }
    else if (diff > 0) { homeChance = 45; drawChance = 30; awayChance = 25; domLabel = `Незначна перевага: ${match.homeTeam.name}`; domTeam = "home"; }
    else { homeChance = 25; drawChance = 30; awayChance = 45; domLabel = `Незначна перевага: ${match.awayTeam.name}`; domTeam = "away"; }
  }

  const options = [
    { id: "home" as const, label: match.homeTeam.name, shortLabel: match.homeTeam.shortName || match.homeTeam.name, chance: homeChance, color: "bg-[#ee2e24]" },
    { id: "draw" as const, label: "Нічия", shortLabel: "Нічия", chance: drawChance, color: "bg-yellow-500" },
    { id: "away" as const, label: match.awayTeam.name, shortLabel: match.awayTeam.shortName || match.awayTeam.name, chance: awayChance, color: "bg-blue-500" },
  ];

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
          <h3 className="text-sm font-bold text-white">Шанс на перемогу</h3>
        </div>

        <div className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5",
          domTeam === "equal" ? "bg-yellow-500/10 text-yellow-400" :
          domTeam === "home" ? "bg-[#ee2e24]/10 text-[#ee2e24]" : "bg-blue-500/10 text-blue-400"
        )}>
          <Zap className="h-3 w-3" />
          {domLabel}
        </div>

        <div className="space-y-3 mb-5">
          {options.map(opt => (
            <div key={opt.id} className="flex items-center gap-3">
              <span className="text-xs text-white/60 font-medium w-24 truncate">{opt.shortLabel}</span>
              <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                <div className={`${opt.color} h-full rounded-full transition-all duration-700`} style={{ width: `${opt.chance}%` }} />
              </div>
              <span className="text-sm font-black text-white w-10 text-right">{opt.chance}%</span>
            </div>
          ))}
        </div>
      </div>

      {!isFinished && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="h-4 w-4 text-[#ee2e24]" />
            <h3 className="text-sm font-bold text-white">Твій прогноз</h3>
          </div>
          <p className="text-xs text-white/50 mb-4">Хто виграє цей матч на твою думку?</p>

          {!voted ? (
            <div className="grid grid-cols-3 gap-2">
              {options.map(opt => (
                <button key={opt.id} onClick={() => handleVote(opt.id, opt.label)}
                  className={cn(
                    "py-3 px-2 rounded-xl border text-xs font-bold text-center transition-all hover:scale-105",
                    opt.id === "home" ? "border-[#ee2e24]/30 hover:bg-[#ee2e24]/10 hover:border-[#ee2e24] text-white/80" :
                    opt.id === "draw" ? "border-yellow-500/30 hover:bg-yellow-500/10 hover:border-yellow-500 text-white/80" :
                    "border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-500 text-white/80"
                  )}>
                  <p className="truncate">{opt.shortLabel}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{opt.chance}%</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="text-white font-bold">
                Твій вибір: {options.find(o => o.id === userPick)?.label}
              </p>
              <p className="text-white/40 text-xs mt-1">Дякуємо за прогноз!</p>
              <button onClick={() => { setVoted(false); setUserPick(null); }}
                className="mt-3 text-xs text-white/30 hover:text-white/60 transition-colors underline">
                Змінити прогноз
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const TABS = [
  { id: "overview",    label: "Огляд"      },
  { id: "lineups",     label: "Склади"     },
  { id: "stats",       label: "Статистика" },
  { id: "table",       label: "Таблиця"    },
  { id: "h2h",         label: "H2H"        },
  { id: "prediction",  label: "Коефіцієнти"},
  { id: "news",        label: "Новини"     },
];

export function MatchDetailClient({ match }: { match: any }) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      {/* Tab bar */}
      <div className="sticky top-[57px] z-20 bg-[#001018] border-b border-white/[0.06]">
        <div className="flex overflow-x-auto scrollbar-none max-w-3xl mx-auto px-4">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all shrink-0",
                activeTab === tab.id
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-white/40 border-transparent hover:text-white/70 hover:border-white/10"
              )}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 py-6 max-w-3xl mx-auto">
        {activeTab === "overview"   && <OverviewTab   match={match} />}
        {activeTab === "lineups"    && <LineupsTab    match={match} />}
        {activeTab === "stats"      && <StatsTab      match={match} />}
        {activeTab === "table"      && <TableTab      match={match} />}
        {activeTab === "h2h"        && <H2HTab        match={match} />}
        {activeTab === "prediction" && <PredictionTab match={match} />}
        {activeTab === "news"       && <NewsTab       match={match} />}
      </div>
    </>
  );
}
