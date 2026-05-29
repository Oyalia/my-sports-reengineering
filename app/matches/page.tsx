"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { LiveTicker } from "@/components/news/LiveTicker";
import { DatePicker } from "@/components/ui/date-picker";
import { addDays, isSameDay, format } from "date-fns";
import { uk } from "date-fns/locale";
import { leaguesData, sportsMenu, pinnedLeagues, type League, type Match } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronLeft, ChevronRight, ChevronDown,
  Star, Trophy, Pin, Globe, CalendarDays,
  Activity, Award, Crosshair, MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

// ─── Mock matches per date offset ────────────────────────────────
const matchesByOffset: Record<number, League[]> = {
  [-1]: [
    {
      id: "epl", name: "Прем'єр-ліга", country: "Англія", countryCode: "GB-ENG", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      matches: [
        { id: "p1", homeTeam: { id: "arsenal", name: "Арсенал", shortName: "ARS" }, awayTeam: { id: "chelsea", name: "Челсі", shortName: "CHE" }, homeScore: 2, awayScore: 0, status: "finished" },
        { id: "p2", homeTeam: { id: "liverpool", name: "Ліверпуль", shortName: "LIV" }, awayTeam: { id: "everton", name: "Евертон", shortName: "EVE" }, homeScore: 3, awayScore: 1, status: "finished" },
      ],
    },
    {
      id: "laliga", name: "Ла Ліга", country: "Іспанія", countryCode: "ES", flag: "🇪🇸",
      matches: [
        { id: "p3", homeTeam: { id: "real-madrid", name: "Реал Мадрид", shortName: "RMA" }, awayTeam: { id: "getafe", name: "Хетафе", shortName: "GET" }, homeScore: 4, awayScore: 0, status: "finished" },
      ],
    },
  ],
  [0]: leaguesData,
  [1]: [
    {
      id: "ucl", name: "Ліга чемпіонів", country: "UEFA", countryCode: "EU", flag: "⭐",
      matches: [
        { id: "t1", homeTeam: { id: "barcelona", name: "Барселона", shortName: "FCB" }, awayTeam: { id: "psg", name: "ПСЖ", shortName: "PSG" }, homeScore: null, awayScore: null, status: "scheduled", time: "21:00" },
        { id: "t2", homeTeam: { id: "manchester-city", name: "Манчестер Сіті", shortName: "MCI" }, awayTeam: { id: "real-madrid", name: "Реал Мадрид", shortName: "RMA" }, homeScore: null, awayScore: null, status: "scheduled", time: "21:00" },
      ],
    },
    {
      id: "bundesliga", name: "Бундесліга", country: "Німеччина", countryCode: "DE", flag: "🇩🇪",
      matches: [
        { id: "t3", homeTeam: { id: "bayern-munich", name: "Баварія", shortName: "BAY" }, awayTeam: { id: "borussia-dortmund", name: "Боруссія", shortName: "BVB" }, homeScore: null, awayScore: null, status: "scheduled", time: "18:30" },
      ],
    },
    {
      id: "upl", name: "Прем'єр-ліга України", country: "Україна", countryCode: "UA", flag: "🇺🇦",
      matches: [
        { id: "t4", homeTeam: { id: "dynamo", name: "Динамо Київ", shortName: "DYN" }, awayTeam: { id: "shakhtar", name: "Шахтар", shortName: "SHA" }, homeScore: null, awayScore: null, status: "scheduled", time: "19:00" },
      ],
    },
  ],
  [2]: [
    {
      id: "laliga", name: "Ла Ліга", country: "Іспанія", countryCode: "ES", flag: "🇪🇸",
      matches: [
        { id: "f1", homeTeam: { id: "atletico-madrid", name: "Атлетіко Мадрид", shortName: "ATM" }, awayTeam: { id: "villarreal", name: "Вільяреал", shortName: "VIL" }, homeScore: null, awayScore: null, status: "scheduled", time: "20:00" },
        { id: "f2", homeTeam: { id: "sevilla", name: "Севілья", shortName: "SEV" }, awayTeam: { id: "barcelona", name: "Барселона", shortName: "FCB" }, homeScore: null, awayScore: null, status: "scheduled", time: "22:00" },
      ],
    },
  ],
};

function getLeaguesForDate(date: Date): League[] {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = new Date(date); d.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  return matchesByOffset[Math.max(-1, Math.min(2, diff))] ?? [];
}

// ─── Score display ────────────────────────────────────────────────
function MatchScore({ match }: { match: Match }) {
  const isLive = match.status === "live" || match.status === "halftime";
  if (match.status === "scheduled") {
    return <span className="text-xs text-white/50 font-medium w-14 text-center">{match.time ?? "--:--"}</span>;
  }
  return (
    <div className="flex items-center gap-1 w-16 justify-center">
      {isLive && <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] animate-pulse shrink-0" />}
      <span className={cn("text-sm font-bold tabular-nums", isLive ? "text-[#ee2e24]" : "text-white/90")}>
        {match.homeScore ?? 0}:{match.awayScore ?? 0}
      </span>
      {isLive && match.minute && <span className="text-[10px] text-[#ee2e24] font-bold">{match.minute}'</span>}
    </div>
  );
}

// ─── Match Row ────────────────────────────────────────────────────
function MatchRow({ match }: { match: Match }) {
  const isLive = match.status === "live" || match.status === "halftime";
  return (
    <div className={cn(
      "flex items-center gap-3 px-5 py-2.5 hover:bg-white/[0.03] transition-colors cursor-pointer border-b border-white/[0.04] last:border-0",
      isLive && "bg-[#ee2e24]/[0.03]"
    )}>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-[13px] font-medium text-white/85 truncate">{match.homeTeam.name}</p>
        <p className="text-[13px] font-medium text-white/85 truncate">{match.awayTeam.name}</p>
      </div>
      <MatchScore match={match} />
    </div>
  );
}

// ─── League Group ─────────────────────────────────────────────────
function LeagueGroup({ league }: { league: League }) {
  const [open, setOpen] = useState(true);
  const liveCount = league.matches.filter(m => m.status === "live" || m.status === "halftime").length;
  return (
    <div className="border-b border-white/[0.06]">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
        <span className="text-lg leading-none shrink-0">{league.flag}</span>
        <div className="flex-1 text-left min-w-0">
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider block">{league.country}</span>
          <span className="text-sm font-bold text-white/90 truncate block">{league.name}</span>
        </div>
        {liveCount > 0 && (
          <span className="text-[10px] font-bold text-[#ee2e24] bg-[#ee2e24]/10 px-1.5 py-0.5 rounded animate-pulse">
            {liveCount} LIVE
          </span>
        )}
        <ChevronDown className={cn("h-4 w-4 text-white/30 transition-transform shrink-0", open && "rotate-180")} />
      </button>
      {open && league.matches.map(m => <MatchRow key={m.id} match={m} />)}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────
const sportIcons: Record<string, React.ElementType> = {
  favorites: Star, football: Award, basketball: Activity,
  tennis: Crosshair, hockey: Activity, volleyball: Activity,
  handball: Activity, snooker: Activity, more: MoreHorizontal,
};

function MatchesSidebar({ activeSport, onSport }: { activeSport: string; onSport: (id: string) => void }) {
  return (
    <aside className="hidden lg:flex flex-col w-[220px] shrink-0 border-r border-white/[0.06] bg-[#001018]">
      <ScrollArea className="flex-1">
        <div className="py-3 space-y-1">
          {/* Sport tabs */}
          <p className="px-4 pt-1 pb-2 text-[10px] font-bold text-white/25 uppercase tracking-widest">Вид спорту</p>
          {sportsMenu.map(s => {
            const Icon = sportIcons[s.id] ?? Activity;
            return (
              <button key={s.id} onClick={() => onSport(s.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-all border-l-2",
                  activeSport === s.id
                    ? "text-white bg-[#ee2e24]/10 border-[#ee2e24]"
                    : "text-white/55 hover:text-white hover:bg-white/5 border-transparent"
                )}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{s.label}</span>
                {s.count !== undefined && <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded font-bold">{s.count}</span>}
              </button>
            );
          })}

          <div className="border-t border-white/[0.06] mx-4 my-2" />

          {/* Pinned leagues */}
          <div className="flex items-center gap-2 px-4 pb-1">
            <Pin className="h-3 w-3 text-[#ee2e24]" />
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest">Закріплені ліги</p>
          </div>
          {pinnedLeagues.map(league => (
            <Link key={league.id} href={`/catalog/leagues?q=${encodeURIComponent(league.name)}`}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-white/55 hover:text-white hover:bg-white/5 transition-colors group">
              <span className="text-base leading-none shrink-0">{league.flag}</span>
              <span className="truncate font-medium flex-1">{league.name}</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-40 transition-opacity shrink-0" />
            </Link>
          ))}

          <div className="border-t border-white/[0.06] mx-4 my-2" />

          {/* Countries */}
          <div className="flex items-center gap-2 px-4 pb-1">
            <Globe className="h-3 w-3 text-white/25" />
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest">Країни</p>
          </div>
          {["Англія", "Іспанія", "Німеччина", "Італія", "Франція", "Україна", "Португалія", "Нідерланди"].map(c => (
            <button key={c} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-white/55 hover:text-white hover:bg-white/5 transition-colors group text-left">
              <span className="flex-1 truncate font-medium">{c}</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-40 transition-opacity shrink-0" />
            </button>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
const STATUS_FILTERS = [
  { id: "all", label: "ВСІ" },
  { id: "live", label: "LIVE" },
  { id: "finished", label: "ЗАВЕРШЕНІ" },
  { id: "scheduled", label: "ЗАПЛАНОВАНІ" },
];

export default function MatchesPage() {
  const [activeSport, setActiveSport] = useState("football");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const quickDays = [-1, 0, 1, 2].map(o => addDays(new Date(), o));
  const quickLabels = ["Вчора", "Сьогодні", "Завтра", "+2 дні"];

  const leagues = getLeaguesForDate(selectedDate);
  const filtered = leagues
    .map(lg => ({
      ...lg,
      matches: activeFilter === "all"
        ? lg.matches
        : lg.matches.filter(m =>
            activeFilter === "live"
              ? m.status === "live" || m.status === "halftime"
              : m.status === activeFilter
          ),
    }))
    .filter(lg => lg.matches.length > 0);

  const totalMatches = filtered.reduce((s, l) => s + l.matches.length, 0);
  const liveMatches  = filtered.reduce((s, l) => s + l.matches.filter(m => m.status === "live" || m.status === "halftime").length, 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#00131b]">
      <Header />
      <LiveTicker />

      <div className="flex flex-1 max-w-screen-2xl mx-auto w-full">
        <MatchesSidebar activeSport={activeSport} onSport={setActiveSport} />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* ── Date & Filter Bar ── */}
          <div className="sticky top-16 z-30 bg-[#001018] border-b border-white/[0.06]">

            {/* Date row */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04] overflow-x-auto scrollbar-none">
              <CalendarDays className="h-4 w-4 text-white/25 shrink-0" />
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
                onClick={() => setSelectedDate(d => addDays(d, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {quickDays.map((day, i) => (
                <button key={i} onClick={() => setSelectedDate(day)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0",
                    isSameDay(day, selectedDate)
                      ? "bg-[#ee2e24] text-white shadow shadow-[#ee2e24]/30"
                      : "text-white/45 hover:text-white hover:bg-white/5"
                  )}>
                  {quickLabels[i]}
                </button>
              ))}
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
                onClick={() => setSelectedDate(d => addDays(d, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <div className="ml-auto shrink-0">
                <DatePicker value={selectedDate} onChange={d => d && setSelectedDate(d)}
                  clearable={false} className="h-7 text-xs px-2 min-w-[140px]" />
              </div>
            </div>

            {/* Status filters */}
            <div className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto scrollbar-none">
              {STATUS_FILTERS.map(f => (
                <button key={f.id} onClick={() => setActiveFilter(f.id)}
                  className={cn(
                    "px-3 py-1 text-xs font-bold rounded-full border transition-all shrink-0",
                    activeFilter === f.id
                      ? "bg-[#ee2e24] text-white border-[#ee2e24] shadow shadow-[#ee2e24]/20"
                      : "bg-transparent text-white/45 border-white/10 hover:text-white hover:border-white/30"
                  )}>
                  {f.id === "live" ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      {f.label}
                    </span>
                  ) : f.label}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-3 text-xs text-white/25 shrink-0">
                {liveMatches > 0 && <span className="text-[#ee2e24] font-bold animate-pulse">● {liveMatches} LIVE</span>}
                <span>{totalMatches} матч{totalMatches === 1 ? "" : totalMatches < 5 ? "і" : "ів"}</span>
                <span className="hidden sm:inline capitalize">{format(selectedDate, "d MMMM yyyy", { locale: uk })}</span>
              </div>
            </div>
          </div>

          {/* ── Match list ── */}
          <ScrollArea className="flex-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
                <Trophy className="h-12 w-12 text-white/10" />
                <p className="text-white/35 font-medium">Матчів на цю дату не знайдено</p>
                <p className="text-white/20 text-sm">Спробуй обрати інший день або змінити фільтр</p>
              </div>
            ) : (
              filtered.map(league => <LeagueGroup key={league.id} league={league} />)
            )}
          </ScrollArea>
        </main>
      </div>
    </div>
  );
}
