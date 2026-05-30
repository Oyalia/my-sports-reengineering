"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { getMockMatchDetail, type MockMatchDetail } from "@/lib/mock-match-detail";
import { cn } from "@/lib/utils";
import {
  ChevronLeft, Goal, AlertTriangle, ArrowLeftRight,
  Target, Clock, Users, Trophy, TrendingUp, Zap, BarChart2,
  MessageCircle, Repeat2, Calendar
} from "lucide-react";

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
  if (type === "GOAL" || type === "PENALTY_SCORED") return <span className="text-base">⚽</span>;
  if (type === "OWN_GOAL") return <span className="text-base">⚽</span>;
  if (type === "YELLOW_CARD") return <span className="w-3.5 h-4 bg-yellow-400 rounded-sm inline-block align-middle" />;
  if (type === "RED_CARD")    return <span className="w-3.5 h-4 bg-red-600 rounded-sm inline-block align-middle" />;
  if (type === "SUBSTITUTION") return <span className="text-base">🔄</span>;
  return <span>•</span>;
}

// ─── Tab Components ───────────────────────────────────────────────

function OverviewTab({ match }: { match: MockMatchDetail }) {
  return (
    <div className="space-y-6">
      {/* Events timeline */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Хронологія подій</h3>
        {match.events.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">Подій ще немає</p>
        ) : (
          <div className="space-y-3">
            {match.events.map(ev => (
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

function StatsTab({ match }: { match: MockMatchDetail }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-[#ee2e24]">{match.homeTeam.shortName}</span>
        <span className="text-xs text-white/40 uppercase tracking-widest">Статистика</span>
        <span className="text-sm font-bold text-blue-400">{match.awayTeam.shortName}</span>
      </div>
      {match.stats.map(s => (
        <StatBar key={s.label} label={s.label} home={s.home} away={s.away} homePercent={s.homePercent} />
      ))}
    </div>
  );
}

function TableTab({ match }: { match: MockMatchDetail }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
      <div className="px-5 py-3 border-b border-white/5">
        <h3 className="text-sm font-bold text-white">
          {match.league.flag} {match.league.name} — {match.season}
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
            {match.standings.map((row, i) => (
              <tr key={i} className={cn(
                "border-b border-white/[0.04] transition-colors",
                row.isHighlighted ? "bg-[#ee2e24]/[0.07]" : "hover:bg-white/[0.02]"
              )}>
                <td className="px-3 py-2.5 text-white/40 font-bold text-xs">{row.position}</td>
                <td className="px-3 py-2.5">
                  <span className={cn("font-semibold", row.isHighlighted ? "text-white" : "text-white/80")}>
                    {row.team}
                  </span>
                </td>
                <td className="px-2 py-2.5 text-center text-white/60">{row.played}</td>
                <td className="px-2 py-2.5 text-center text-white/60">{row.won}</td>
                <td className="px-2 py-2.5 text-center text-white/60">{row.drawn}</td>
                <td className="px-2 py-2.5 text-center text-white/60">{row.lost}</td>
                <td className="px-2 py-2.5 text-center text-white/60">{row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                <td className="px-3 py-2.5 text-center font-black text-white">{row.points}</td>
                <td className="px-3 py-2.5 hidden sm:table-cell">
                  <div className="flex gap-0.5">
                    {row.form.split("").map((c, j) => <FormBadge key={j} char={c} />)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function H2HTab({ match }: { match: MockMatchDetail }) {
  const homeId = match.homeTeam.id;
  const awayId = match.awayTeam.id;
  const homeWins = match.h2h.filter(m =>
    (m.homeTeam === match.homeTeam.name && m.homeScore > m.awayScore) ||
    (m.awayTeam === match.homeTeam.name && m.awayScore > m.homeScore)
  ).length;
  const awayWins = match.h2h.filter(m =>
    (m.homeTeam === match.awayTeam.name && m.homeScore > m.awayScore) ||
    (m.awayTeam === match.awayTeam.name && m.awayScore > m.homeScore)
  ).length;
  const draws = match.h2h.length - homeWins - awayWins;

  return (
    <div className="space-y-4">
      {/* H2H summary */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Особисті зустрічі</h3>
        <div className="flex items-center justify-center gap-8 mb-6">
          <div className="text-center">
            <p className="text-3xl font-black text-[#ee2e24]">{homeWins}</p>
            <p className="text-xs text-white/40 mt-1 truncate max-w-[80px]">{match.homeTeam.shortName}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-white/50">{draws}</p>
            <p className="text-xs text-white/40 mt-1">Нічиї</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-blue-400">{awayWins}</p>
            <p className="text-xs text-white/40 mt-1 truncate max-w-[80px]">{match.awayTeam.shortName}</p>
          </div>
        </div>

        {/* Match list */}
        <div className="space-y-2">
          {match.h2h.map((m, i) => {
            const homeWon = m.homeScore > m.awayScore;
            const awayWon = m.awayScore > m.homeScore;
            return (
              <div key={i} className="flex items-center gap-2 py-2 border-b border-white/5 last:border-0 text-sm">
                <span className="text-white/30 text-xs w-20 shrink-0">{new Date(m.date).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit" })}</span>
                <span className={cn("flex-1 truncate text-right font-medium", homeWon ? "text-white" : "text-white/60")}>{m.homeTeam}</span>
                <span className="font-black text-white bg-white/10 px-2 py-0.5 rounded tabular-nums text-xs mx-1 shrink-0">{m.homeScore}:{m.awayScore}</span>
                <span className={cn("flex-1 truncate font-medium", awayWon ? "text-white" : "text-white/60")}>{m.awayTeam}</span>
                <span className="text-white/20 text-xs hidden sm:inline shrink-0">{m.competition}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PredictionTab({ match }: { match: MockMatchDetail }) {
  const [userPick, setUserPick] = useState<"home" | "draw" | "away" | null>(null);
  const [voted, setVoted] = useState(false);

  const handleVote = (pick: "home" | "draw" | "away") => {
    setUserPick(pick);
    setVoted(true);
  };

  const options = [
    { id: "home" as const, label: match.homeTeam.name, shortLabel: match.homeTeam.shortName, chance: match.prediction.homeWinChance, color: "bg-[#ee2e24]" },
    { id: "draw" as const, label: "Нічия",              shortLabel: "Нічия",                  chance: match.prediction.drawChance,    color: "bg-yellow-500" },
    { id: "away" as const, label: match.awayTeam.name,  shortLabel: match.awayTeam.shortName,  chance: match.prediction.awayWinChance, color: "bg-blue-500" },
  ];

  return (
    <div className="space-y-4">
      {/* Win probability */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
          <h3 className="text-sm font-bold text-white">Шанс на перемогу</h3>
        </div>

        {/* Dominance badge */}
        <div className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5",
          match.prediction.dominantTeam === "equal" ? "bg-yellow-500/10 text-yellow-400" :
          match.prediction.dominantTeam === "home" ? "bg-[#ee2e24]/10 text-[#ee2e24]" : "bg-blue-500/10 text-blue-400"
        )}>
          <Zap className="h-3 w-3" />
          {match.prediction.dominanceLabel}
        </div>

        {/* Probability bars */}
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

        {/* Tip */}
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
          <p className="text-xs text-white/60 leading-relaxed">{match.prediction.tip}</p>
        </div>
      </div>

      {/* User prediction */}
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

// ─── Match Header ─────────────────────────────────────────────────
function MatchHeader({ match }: { match: MockMatchDetail }) {
  const isLive     = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";

  return (
    <div className="bg-gradient-to-b from-[#001e28] to-[#00131b] border-b border-white/5 pt-4 pb-6 px-4">
      {/* League + date */}
      <div className="flex items-center gap-2 mb-5 text-xs text-white/40">
        <span>{match.league.flag}</span>
        <span className="font-semibold">{match.league.name}</span>
        {match.round && <><span>·</span><span>{match.round}</span></>}
      </div>

      {/* Teams + score */}
      <div className="flex items-center justify-between gap-4">
        {/* Home */}
        <div className="flex-1 text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl font-black text-white mx-auto"
               style={{ backgroundColor: match.homeTeam.color + "33", borderColor: match.homeTeam.color + "66" }}>
            {match.homeTeam.name.charAt(0)}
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
            </div>
          )}
        </div>

        {/* Away */}
        <div className="flex-1 text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl font-black text-white mx-auto"
               style={{ backgroundColor: match.awayTeam.color + "33", borderColor: match.awayTeam.color + "66" }}>
            {match.awayTeam.name.charAt(0)}
          </div>
          <p className="text-sm font-bold text-white leading-tight">{match.awayTeam.name}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────
const TABS = [
  { id: "overview",    label: "Огляд"      },
  { id: "stats",       label: "Статистика" },
  { id: "table",       label: "Таблиця"    },
  { id: "h2h",         label: "H2H"        },
  { id: "prediction",  label: "Прогноз"    },
];

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  const [match, setMatch] = useState<MockMatchDetail | null>(null);

  useEffect(() => {
    const detail = getMockMatchDetail(params.id);
    setMatch(detail);
  }, [params.id]);

  if (!match) {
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
      </div>
    </div>
  );
}
