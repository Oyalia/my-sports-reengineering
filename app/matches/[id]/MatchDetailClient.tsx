"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Goal, Zap, TrendingUp, MessageCircle
} from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";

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
      {/* Events timeline */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Хронологія подій</h3>
        {match.events.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">Подій ще немає</p>
        ) : (
          <div className="space-y-3">
            {match.events.map((ev: any) => (
              <div key={ev.id} className={cn("flex items-center gap-3", ev.team === "AWAY" && "flex-row-reverse")}>
                <span className="text-xs text-white/40 font-bold tabular-nums w-8 text-center shrink-0">{ev.minute}′</span>
                <div className={cn("flex items-center gap-2 flex-1", ev.team === "AWAY" && "flex-row-reverse")}>
                  <EventIcon type={ev.type} />
                  <div className={ev.team === "AWAY" ? "text-right" : ""}>
                    <p className="text-sm font-semibold text-white">{ev.playerName}</p>
                    {ev.player2Name && (
                      <p className="text-xs text-white/40">
                        {ev.type === "GOAL" || ev.type === "PENALTY_SCORED" ? `Асист: ${ev.player2Name}` :
                         ev.type === "SUBSTITUTION" ? `↑ ${ev.player2Name}` : ev.player2Name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Особисті зустрічі</h3>
        <div className="flex items-center justify-center gap-8 mb-6">
          <div className="text-center">
            <p className="text-3xl font-black text-[#ee2e24]">{homeWins}</p>
            <p className="text-xs text-white/40 mt-1 truncate max-w-[80px]">{match.homeTeam.shortName || match.homeTeam.name}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-white/50">{draws}</p>
            <p className="text-xs text-white/40 mt-1">Нічиї</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-blue-400">{awayWins}</p>
            <p className="text-xs text-white/40 mt-1 truncate max-w-[80px]">{match.awayTeam.shortName || match.awayTeam.name}</p>
          </div>
        </div>

        <div className="space-y-2">
          {match.h2h.map((m: any) => {
            const isHome = m.homeTeamId === match.homeTeam.id;
            const homeWon = m.homeScore > m.awayScore;
            const awayWon = m.awayScore > m.homeScore;
            return (
              <div key={m.id} className="flex items-center gap-2 py-2 border-b border-white/5 last:border-0 text-sm">
                <span className="text-white/30 text-xs w-20 shrink-0">{new Date(m.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit" })}</span>
                <span className={cn("flex-1 truncate text-right font-medium", homeWon ? "text-white" : "text-white/60")}>{m.homeTeam.name}</span>
                <span className="font-black text-white bg-white/10 px-2 py-0.5 rounded tabular-nums text-xs mx-1 shrink-0">{m.homeScore}:{m.awayScore}</span>
                <span className={cn("flex-1 truncate font-medium", awayWon ? "text-white" : "text-white/60")}>{m.awayTeam.name}</span>
                <span className="text-white/20 text-xs hidden sm:inline shrink-0">{m.league.name}</span>
              </div>
            );
          })}
          {match.h2h.length === 0 && <p className="text-center text-white/30 text-xs py-4">Немає історії зустрічей</p>}
        </div>
      </div>
    </div>
  );
}

function PredictionTab({ match }: { match: any }) {
  const [userPick, setUserPick] = useState<"home" | "draw" | "away" | null>(null);
  const [voted, setVoted] = useState(false);

  const handleVote = (pick: "home" | "draw" | "away") => {
    setUserPick(pick);
    setVoted(true);
  };

  // Generate deterministic prediction based on standings diff
  const homeStanding = match.standings.find((s: any) => s.team.name === match.homeTeam.name);
  const awayStanding = match.standings.find((s: any) => s.team.name === match.awayTeam.name);
  
  let homeChance = 38, drawChance = 30, awayChance = 32;
  let domLabel = "Рівні суперники";
  let domTeam = "equal";
  
  if (homeStanding && awayStanding) {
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

      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="h-4 w-4 text-[#ee2e24]" />
          <h3 className="text-sm font-bold text-white">Твій прогноз</h3>
        </div>
        <p className="text-xs text-white/50 mb-4">Хто виграє цей матч на твою думку?</p>

        {!voted ? (
          <div className="grid grid-cols-3 gap-2">
            {options.map(opt => (
              <button key={opt.id} onClick={() => handleVote(opt.id)}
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
    </div>
  );
}

const TABS = [
  { id: "overview",    label: "Огляд"      },
  { id: "stats",       label: "Статистика" },
  { id: "table",       label: "Таблиця"    },
  { id: "h2h",         label: "H2H"        },
  { id: "prediction",  label: "Прогноз"    },
];

export function MatchDetailClient({ match }: { match: any }) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      {/* Tab bar */}
      <div className="sticky top-[57px] z-20 bg-[#001018] border-b border-white/[0.06]">
        <div className="flex overflow-x-auto scrollbar-none">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all shrink-0",
                activeTab === tab.id
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-white/40 border-transparent hover:text-white/70"
              )}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 py-6">
        {activeTab === "overview"   && <OverviewTab   match={match} />}
        {activeTab === "stats"      && <StatsTab      match={match} />}
        {activeTab === "table"      && <TableTab      match={match} />}
        {activeTab === "h2h"        && <H2HTab        match={match} />}
        {activeTab === "prediction" && <PredictionTab match={match} />}
      </div>
    </>
  );
}
