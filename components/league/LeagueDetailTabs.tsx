import Link from "next/link";
import { Calendar, Trophy } from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { parsePlayerExtendedData } from "@/components/players/types";

export interface LeagueStandingItem {
  id: string;
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  team: {
    id: string;
    slug: string | null;
    name: string;
    shortName: string | null;
    logo: string | null;
  };
}

export interface LeagueMatchItem {
  id: string;
  status: string;
  startTime: Date | string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { id: string; slug: string | null; name: string; logo: string | null };
  awayTeam: { id: string; slug: string | null; name: string; logo: string | null };
}

export interface LeagueTeamWithPlayers {
  id: string;
  slug: string | null;
  name: string;
  logo: string | null;
  players: {
    id: string;
    slug: string | null;
    name: string;
    image: string | null;
    nationality: string | null;
    extendedData: unknown;
  }[];
}

export interface LeagueSeasonItem {
  id: string;
  name: string;
  isCurrent: boolean;
  standings: LeagueStandingItem[];
  matches: LeagueMatchItem[];
}

export function computeSplitStandings(
  standings: readonly LeagueStandingItem[],
  matches: readonly LeagueMatchItem[],
  side: "home" | "away"
): LeagueStandingItem[] {
  return standings
    .map((st) => {
      const acc: LeagueStandingItem = {
        ...st,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
      };
      for (const m of matches) {
        if (m.status !== "FINISHED") continue;
        const matchesSide = side === "home" ? m.homeTeamId === st.teamId : m.awayTeamId === st.teamId;
        if (!matchesSide) continue;
        const gf = side === "home" ? (m.homeScore ?? 0) : (m.awayScore ?? 0);
        const ga = side === "home" ? (m.awayScore ?? 0) : (m.homeScore ?? 0);
        acc.played += 1;
        acc.goalsFor += gf;
        acc.goalsAgainst += ga;
        if (gf > ga) {
          acc.won += 1;
          acc.points += 3;
        } else if (gf === ga) {
          acc.drawn += 1;
          acc.points += 1;
        } else {
          acc.lost += 1;
        }
      }
      return acc;
    })
    .sort(
      (a, b) =>
        b.points - a.points || b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
    );
}

export function LeagueOverviewTab({
  leagueSlugOrId,
  seasonQuery,
  standings,
  finishedMatches,
}: {
  leagueSlugOrId: string;
  seasonQuery: string;
  standings: readonly LeagueStandingItem[];
  finishedMatches: readonly LeagueMatchItem[];
}) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#ee2e24]" /> Лідери сезону
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {standings.slice(0, 3).map((st, i) => (
            <div
              key={st.id}
              className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-white/40 font-bold">#{i + 1} Місце</div>
                <div className="text-white font-bold truncate">{st.team.name}</div>
              </div>
              <div className="text-[#ee2e24] font-black text-2xl">{st.points}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#ee2e24]" /> Останні результати
        </h3>
        <div className="space-y-2">
          {finishedMatches.slice(0, 5).map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
            >
              <div className="flex-1 flex justify-end items-center gap-3">
                <span className="text-white font-medium text-sm text-right">{m.homeTeam.name}</span>
                <SportImage src={m.homeTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="H" />
              </div>
              <div className="px-4 py-1 mx-4 rounded bg-[#ee2e24]/10 text-[#ee2e24] font-black text-lg min-w-[70px] text-center border border-[#ee2e24]/20">
                {m.homeScore ?? 0} - {m.awayScore ?? 0}
              </div>
              <div className="flex-1 flex justify-start items-center gap-3">
                <SportImage src={m.awayTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="A" />
                <span className="text-white font-medium text-sm">{m.awayTeam.name}</span>
              </div>
            </div>
          ))}
        </div>
        <Link
          href={`/catalog/leagues/${leagueSlugOrId}?tab=results${seasonQuery}`}
          className="mt-4 block text-center text-sm font-medium text-[#ee2e24] hover:text-[#ff4444] transition-colors"
        >
          Дивитись усі результати
        </Link>
      </div>
    </div>
  );
}

export function LeagueMatchesTab({
  title,
  emptyLabel,
  matches,
  showScore,
}: {
  title: string;
  emptyLabel: string;
  matches: readonly LeagueMatchItem[];
  showScore: boolean;
}) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="px-6 py-4 border-b border-white/10 bg-white/5">
        <h3 className="text-white font-bold">{title}</h3>
      </div>
      <div className="p-4 space-y-2">
        {matches.length === 0 && <div className="text-white/40 text-center py-8">{emptyLabel}</div>}
        {matches.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-transparent hover:border-white/10 transition-colors"
          >
            <div className="text-white/30 text-xs w-24">
              {new Date(m.startTime).toLocaleDateString("uk-UA")}
            </div>
            <div className="flex-1 flex justify-end items-center gap-3">
              <span
                className={`text-sm ${
                  showScore && (m.homeScore ?? 0) > (m.awayScore ?? 0)
                    ? "text-white font-bold"
                    : "text-white/70"
                }`}
              >
                {m.homeTeam.name}
              </span>
              <SportImage src={m.homeTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="H" />
            </div>
            {showScore ? (
              <div className="px-4 py-1 mx-4 rounded bg-[#ee2e24]/10 text-[#ee2e24] font-black text-lg min-w-[70px] text-center border border-[#ee2e24]/20">
                {m.homeScore ?? 0} - {m.awayScore ?? 0}
              </div>
            ) : (
              <div className="px-4 py-1 mx-4 rounded bg-white/5 text-white/50 font-bold text-sm min-w-[70px] text-center">
                vs
              </div>
            )}
            <div className="flex-1 flex justify-start items-center gap-3">
              <SportImage src={m.awayTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="A" />
              <span
                className={`text-sm ${
                  showScore && (m.awayScore ?? 0) > (m.homeScore ?? 0)
                    ? "text-white font-bold"
                    : "text-white/70"
                }`}
              >
                {m.awayTeam.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const STANDINGS_SUBTABS = [
  { id: "overall", label: "Загалом" },
  { id: "home", label: "Вдома" },
  { id: "away", label: "На виїзді" },
] as const;

export function LeagueStandingsTab({
  leagueSlugOrId,
  sportType,
  seasonQuery,
  subtab,
  standings,
}: {
  leagueSlugOrId: string;
  sportType: string;
  seasonQuery: string;
  subtab: string;
  standings: readonly LeagueStandingItem[];
}) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 bg-white/5 flex gap-2 overflow-x-auto scrollbar-hide">
        {STANDINGS_SUBTABS.map((st) => (
          <Link
            key={st.id}
            href={`/catalog/leagues/${leagueSlugOrId}?tab=standings&subtab=${st.id}${seasonQuery}`}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${
              subtab === st.id
                ? "bg-[#ee2e24]/10 text-[#ee2e24] border-[#ee2e24]/30"
                : "bg-transparent text-white/40 border-white/10 hover:border-white/20 hover:text-white"
            }`}
          >
            {st.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-[2rem_1fr_repeat(5,2.5rem)_3rem] sm:grid-cols-[2.5rem_1fr_repeat(5,3rem)_3.5rem] gap-x-2 px-4 py-3 border-b border-white/10 text-[10px] sm:text-xs text-white/30 font-bold uppercase tracking-wider">
        <span className="text-center">#</span>
        <span>Команда</span>
        <span className="text-center">І</span>
        <span className="text-center">В</span>
        <span className="text-center">Н</span>
        <span className="text-center">П</span>
        <span className="text-center">
          {sportType === "HOCKEY" ? "Шайби" : sportType === "TENNIS" ? "Сети" : "М'ячі"}
        </span>
        <span className="text-center text-white/50">О</span>
      </div>

      {standings.length === 0 ? (
        <div className="p-8 text-center text-white/40">Таблиця формується...</div>
      ) : (
        standings.map((row, idx) => {
          const isTop4 = idx < 4;
          const isRelegation = idx > standings.length - 4;
          const accentColor = isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "transparent";

          return (
            <div
              key={row.teamId}
              className="grid grid-cols-[2rem_1fr_repeat(5,2.5rem)_3rem] sm:grid-cols-[2.5rem_1fr_repeat(5,3rem)_3.5rem] gap-x-2 px-4 py-2.5 border-b border-white/5 last:border-0 hover:bg-white/[0.04] transition-colors items-center"
              style={{ borderLeft: `3px solid ${accentColor}` }}
            >
              <span
                className="text-center text-xs sm:text-sm font-black"
                style={{
                  color: isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "rgba(255,255,255,0.4)",
                }}
              >
                {idx + 1}
              </span>
              <div className="flex items-center gap-2 min-w-0 pl-1">
                <Link
                  href={`/catalog/teams/${row.team.slug || row.team.id}`}
                  className="text-white text-xs sm:text-sm font-semibold truncate hover:text-[#ee2e24] transition-colors no-underline"
                >
                  {row.team.name}
                </Link>
              </div>
              <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.played}</span>
              <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.won}</span>
              <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.drawn}</span>
              <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.lost}</span>
              <span className="text-center text-[10px] sm:text-xs text-white/40 tabular-nums whitespace-nowrap">
                {row.goalsFor}:{row.goalsAgainst}
              </span>
              <span className="text-center text-xs sm:text-sm font-black text-white tabular-nums">
                {row.points}
              </span>
            </div>
          );
        })
      )}
    </div>
  );
}

export function LeagueStatsTab({
  leagueSlugOrId,
  sportType,
  seasonQuery,
  subtab,
  teams,
}: {
  leagueSlugOrId: string;
  sportType: string;
  seasonQuery: string;
  subtab: string;
  teams: readonly LeagueTeamWithPlayers[];
}) {
  const statsSubtabs =
    sportType === "BASKETBALL"
      ? [
          { id: "goals", label: "Очки" },
          { id: "assists", label: "Підбирання" },
        ]
      : sportType === "HOCKEY"
      ? [
          { id: "goals", label: "Шайби" },
          { id: "assists", label: "Асисти" },
          { id: "saves", label: "Сейви" },
        ]
      : [
          { id: "goals", label: "Голи" },
          { id: "assists", label: "Асисти" },
          { id: "saves", label: "Сейви" },
          { id: "penaltySaves", label: "Відбиті пен." },
        ];

  const currentStatTab = statsSubtabs.some((s) => s.id === subtab) ? subtab : "goals";

  const allPlayers = teams.flatMap((team) =>
    team.players.map((p) => {
      const ext = parsePlayerExtendedData(p.extendedData);
      const latest = ext.careerStats?.[0];
      return {
        ...p,
        team,
        statValue:
          currentStatTab === "goals"
            ? sportType === "BASKETBALL"
              ? (latest?.points ?? 0)
              : (latest?.goals ?? 0)
            : currentStatTab === "assists"
            ? sportType === "BASKETBALL"
              ? (latest?.rebounds ?? 0)
              : (latest?.assists ?? 0)
            : currentStatTab === "saves"
            ? (latest?.saves ?? 0)
            : (latest?.penaltySaves ?? 0),
      };
    })
  );

  const topPlayers = [...allPlayers].sort((a, b) => b.statValue - a.statValue).slice(0, 10);

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 bg-white/5 flex gap-2 overflow-x-auto scrollbar-hide">
        {statsSubtabs.map((st) => (
          <Link
            key={st.id}
            href={`/catalog/leagues/${leagueSlugOrId}?tab=stats&subtab=${st.id}${seasonQuery}`}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${
              currentStatTab === st.id
                ? "bg-[#ee2e24]/10 text-[#ee2e24] border-[#ee2e24]/30"
                : "bg-transparent text-white/40 border-white/10 hover:border-white/20 hover:text-white"
            }`}
          >
            {st.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-[2rem_1fr_4rem] gap-x-2 px-6 py-3 border-b border-white/10 text-xs text-white/30 font-bold uppercase tracking-wider">
        <span className="text-center">#</span>
        <span>Гравець</span>
        <span className="text-right">Кількість</span>
      </div>

      <div className="divide-y divide-white/5">
        {topPlayers.map((p, idx) => (
          <div
            key={p.id}
            className="grid grid-cols-[2rem_1fr_4rem] gap-x-2 px-6 py-3 items-center hover:bg-white/5 transition-colors"
          >
            <span className="text-center text-sm font-black text-white/40">{idx + 1}</span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 shrink-0 overflow-hidden border border-white/10">
                <PlayerAvatar
                  src={p.image}
                  alt={p.name}
                  seed={p.id}
                  className="w-full h-full object-cover"
                  iconClassName="w-5 h-5"
                />
              </div>
              <div>
                <Link
                  href={`/catalog/teams/${p.team.slug || p.team.id}/players/${p.slug || p.id}`}
                  className="text-white font-bold hover:text-[#ee2e24] transition-colors no-underline block"
                >
                  {p.name}
                </Link>
                <div className="flex items-center gap-2 mt-0.5">
                  <Link
                    href={`/catalog/teams/${p.team.slug || p.team.id}`}
                    className="text-[10px] text-white/40 hover:text-white/80 transition-colors uppercase tracking-widest no-underline flex items-center gap-1"
                  >
                    {p.team.name}
                  </Link>
                  {p.nationality && (
                    <span className="text-[10px] text-white/30 flex items-center gap-1 border-l border-white/10 pl-2">
                      <Twemoji emoji={getCountryEmoji(p.nationality)} className="w-3 h-3 flex-shrink-0" />
                      {p.nationality}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right font-black text-[#ee2e24] text-xl">{p.statValue}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
