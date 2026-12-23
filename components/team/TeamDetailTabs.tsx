import Link from "next/link";
import {
  ArrowRightLeft,
  Calendar,
  History,
  Medal,
  Shirt,
  TrendingUp,
  UserCircle2,
} from "lucide-react";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { MatchResultCard } from "@/components/schedule/ScheduleRow";
import { parsePlayerExtendedData, type PlayerTransferRow } from "@/components/players/types";
import type { ScheduleMatch } from "@/lib/schedule";

export interface TeamDetailPlayer {
  id: string;
  slug: string | null;
  name: string;
  position: string | null;
  shirtNumber: number | null;
  nationality: string | null;
  marketValue: number | null;
  image: string | null;
  extendedData: unknown;
}

export interface TeamDetailCoach {
  id: string;
  name: string;
}

export interface TeamDetailStanding {
  id: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  season: {
    name: string;
    league: { name: string; logo: string | null } | null;
  } | null;
}

export interface TeamDetailMatch {
  id: string;
  slug: string | null;
  status: string;
  sportType: string;
  round: string | null;
  venue: string | null;
  minute: number | null;
  startTime: Date | string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { id?: string; name: string; logo: string | null; shortName: string | null };
  awayTeam: { id?: string; name: string; logo: string | null; shortName: string | null };
  league: { id?: string; name: string; country?: string; countryCode?: string | null };
}

const POSITION_LABELS: Record<string, { label: string; title: string; color: string }> = {
  GOALKEEPER: { label: "ВАР", title: "Воротарі", color: "#f59e0b" },
  DEFENDER: { label: "ЗАХ", title: "Захисники", color: "#3b82f6" },
  MIDFIELDER: { label: "ПІВ", title: "Півзахисники", color: "#10b981" },
  FORWARD: { label: "НАП", title: "Нападники", color: "#ee2e24" },
  UNKNOWN: { label: "???", title: "Інші", color: "#6b7280" },
};

const POSITION_ORDER = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD", "UNKNOWN"] as const;

const TRANSFER_TYPE_META: Record<string, { label: string; color: string }> = {
  transfer: { label: "Трансфер", color: "#3b82f6" },
  loan: { label: "Оренда", color: "#f59e0b" },
  free: { label: "Вільний", color: "#10b981" },
  renewal: { label: "Контракт", color: "#8b5cf6" },
};

export function buildTeamFormChartData(finishedMatches: readonly TeamDetailMatch[], teamId: string) {
  let currentPoints = 0;
  return [...finishedMatches].reverse().map((m, idx) => {
    const isHome = m.homeTeamId === teamId;
    const h = m.homeScore ?? 0;
    const a = m.awayScore ?? 0;
    let pts = 1;
    let result: "W" | "D" | "L" = "D";
    if (h > a) {
      result = isHome ? "W" : "L";
      pts = isHome ? 3 : 0;
    } else if (h < a) {
      result = isHome ? "L" : "W";
      pts = isHome ? 0 : 3;
    }
    currentPoints += pts;
    return {
      matchDay: idx + 1,
      points: currentPoints,
      result,
      opponent: isHome ? m.awayTeam.name : m.homeTeam.name,
      score: `${h}:${a}`,
    };
  });
}

export function toScheduleMatch(m: TeamDetailMatch): ScheduleMatch {
  return {
    id: m.id,
    startTime: new Date(m.startTime),
    status: m.status,
    sportType: m.sportType,
    round: m.round,
    venue: m.venue,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    minute: m.minute,
    slug: m.slug,
    homeTeam: {
      id: m.homeTeam.id ?? m.homeTeamId,
      name: m.homeTeam.name,
      shortName: m.homeTeam.shortName,
      logo: m.homeTeam.logo,
    },
    awayTeam: {
      id: m.awayTeam.id ?? m.awayTeamId,
      name: m.awayTeam.name,
      shortName: m.awayTeam.shortName,
      logo: m.awayTeam.logo,
    },
    league: {
      id: m.league.id ?? "",
      name: m.league.name,
      country: m.league.country ?? "",
      countryCode: m.league.countryCode ?? null,
    },
    season: null,
  };
}

export function TeamSquadTab({
  teamSlugOrId,
  teamCountry,
  players,
  coaches,
}: {
  teamSlugOrId: string;
  teamCountry: string | null;
  players: readonly TeamDetailPlayer[];
  coaches: readonly TeamDetailCoach[];
}) {
  const grouped: Record<string, TeamDetailPlayer[]> = {};
  for (const p of players) {
    const pos = p.position ?? "UNKNOWN";
    if (!grouped[pos]) grouped[pos] = [];
    grouped[pos].push(p);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center gap-2">
          <Shirt className="h-4 w-4 text-[#ee2e24]" />
          <h2 className="text-white font-bold text-lg">Склад</h2>
          <span className="text-white/30 text-sm">({players.length} гравців)</span>
        </div>

        {POSITION_ORDER.map((pos) => {
          const group = grouped[pos];
          if (!group || group.length === 0) return null;
          const meta = POSITION_LABELS[pos];

          return (
            <div key={pos} className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 rounded-full" style={{ background: meta.color }} />
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color: meta.color }}>
                  {meta.title}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.map((player) => {
                  const ext = parsePlayerExtendedData(player.extendedData);
                  const rating =
                    ext.overallRating ??
                    (player.marketValue ? Math.min(99, Math.round(60 + player.marketValue / 5000)) : null);
                  const nationality = player.nationality || teamCountry || null;

                  return (
                    <Link
                      key={player.id}
                      href={`/catalog/teams/${teamSlugOrId}/players/${player.slug || player.id}`}
                      className="glass-card px-3 py-2.5 flex items-center gap-3 no-underline hover:border-white/20 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-white/10 bg-white/5 flex items-center justify-center">
                        <PlayerAvatar
                          src={player.image}
                          alt={player.name}
                          seed={player.id}
                          className="w-10 h-10 object-cover"
                          iconClassName="w-5 h-5"
                        />
                      </div>
                      <div
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-black flex-shrink-0"
                        style={{ background: `${meta.color}22`, color: meta.color }}
                      >
                        {rating ?? meta.label}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate group-hover:text-[#ee2e24] transition-colors">
                          {player.name}
                        </p>
                        {nationality && (
                          <p className="text-white/30 text-xs truncate flex items-center gap-1.5 mt-0.5">
                            <Twemoji emoji={getCountryEmoji(nationality)} className="w-3.5 h-3.5" />
                            {nationality}
                          </p>
                        )}
                      </div>
                      {player.marketValue && (
                        <span className="text-xs text-white/25 font-medium flex-shrink-0">
                          €{(player.marketValue / 1000).toFixed(1)}M
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-6">
        {coaches.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <UserCircle2 className="h-4 w-4 text-white/40" />
              <h2 className="text-white font-bold text-lg">Тренерський штаб</h2>
            </div>
            <div className="space-y-2">
              {coaches.map((coach) => (
                <div key={coach.id} className="glass-card p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                    {coach.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white text-sm font-bold">{coach.name}</p>
                    <p className="text-white/40 text-xs">Головний тренер</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TeamStandingsTab({ standings }: { standings: readonly TeamDetailStanding[] }) {
  return (
    <div className="space-y-6">
      <h2 className="text-white font-bold text-lg flex items-center gap-2">
        <Medal className="h-5 w-5 text-[#f59e0b]" /> Турнірне становище
      </h2>
      {standings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {standings.map((s) => (
            <div key={s.id} className="glass-card p-5">
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-white/50 text-xs font-bold uppercase tracking-wider block mb-1">
                    {s.season?.league?.name ?? "Ліга"}
                  </span>
                  <span className="text-white text-sm">Сезон {s.season?.name}</span>
                </div>
                <div className="text-3xl font-black text-[#ee2e24]">#{s.position}</div>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: "Ігри", value: s.played },
                  { label: "Перем.", value: s.won },
                  { label: "Нічиї", value: s.drawn },
                  { label: "Очки", value: s.points },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/5 rounded-xl py-2">
                    <div className="text-white text-base font-black">{value}</div>
                    <div className="text-white/30 text-[10px] uppercase font-bold tracking-widest mt-1">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-10 text-center border-dashed border-2 border-white/5">
          <p className="text-white/40 text-sm">Інформація про турнірну таблицю відсутня</p>
        </div>
      )}
    </div>
  );
}

export function TeamTransfersTab({
  teamSlugOrId,
  players,
}: {
  teamSlugOrId: string;
  players: readonly TeamDetailPlayer[];
}) {
  const allTransfers: { player: TeamDetailPlayer; transfer: PlayerTransferRow }[] = [];
  for (const player of players) {
    const ext = parsePlayerExtendedData(player.extendedData);
    for (const transfer of ext.transfers ?? []) {
      allTransfers.push({ player, transfer });
    }
  }
  allTransfers.sort((a, b) => (b.transfer.season ?? "").localeCompare(a.transfer.season ?? ""));

  const bySeason: Record<string, typeof allTransfers> = {};
  for (const item of allTransfers) {
    const s = item.transfer.season || "Невідомо";
    if (!bySeason[s]) bySeason[s] = [];
    bySeason[s].push(item);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <ArrowRightLeft className="h-5 w-5 text-[#3b82f6]" />
        <h2 className="text-white font-bold text-xl">Трансфери команди</h2>
        <span className="text-white/30 text-sm">({allTransfers.length} переходів)</span>
      </div>

      {allTransfers.length === 0 ? (
        <div className="glass-card p-10 text-center border-dashed border-2 border-white/5">
          <ArrowRightLeft className="h-10 w-10 text-white/10 mb-3 mx-auto" />
          <p className="text-white/40 text-sm">Трансферна інформація відсутня</p>
        </div>
      ) : (
        Object.entries(bySeason)
          .sort(([a], [b]) => b.localeCompare(a))
          .slice(0, 8)
          .map(([season, items]) => (
            <div key={season} className="glass-card overflow-hidden">
              <div className="px-5 py-3 bg-white/5 border-b border-white/10 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#3b82f6]" />
                <span className="text-white font-bold">Сезон {season}</span>
                <span className="text-white/30 text-xs">({items.length} переходів)</span>
              </div>
              <div>
                {items.slice(0, 5).map((item, i) => {
                  const meta =
                    TRANSFER_TYPE_META[item.transfer.type ?? "transfer"] ??
                    TRANSFER_TYPE_META.transfer;
                  return (
                    <div
                      key={i}
                      className="grid grid-cols-[1fr_1.2fr_1.2fr_auto] gap-3 px-5 py-3 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors text-sm"
                    >
                      <Link
                        href={`/catalog/teams/${teamSlugOrId}/players/${item.player.slug || item.player.id}`}
                        className="text-white font-bold truncate hover:text-[#ee2e24] no-underline transition-colors"
                      >
                        {item.player.name}
                      </Link>
                      <div className="text-white/50 truncate flex items-center gap-1.5">
                        <span className="text-white/20">←</span>
                        {item.transfer.from}
                      </div>
                      <div className="text-[#10b981] font-black text-sm">{item.transfer.fee}</div>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap border"
                        style={{
                          color: meta.color,
                          borderColor: `${meta.color}40`,
                          backgroundColor: `${meta.color}15`,
                        }}
                      >
                        {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
      )}
    </div>
  );
}

export function TeamMatchesListTab({
  title,
  emptyLabel,
  icon,
  matches,
}: {
  title: string;
  emptyLabel: string;
  icon: "calendar" | "history";
  matches: readonly TeamDetailMatch[];
}) {
  return (
    <div className="space-y-4 max-w-3xl">
      <h2 className="text-white font-bold text-lg mb-4">{title}</h2>
      {matches.length === 0 ? (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5">
          {icon === "calendar" ? (
            <Calendar className="h-12 w-12 text-white/20 mb-4" />
          ) : (
            <History className="h-12 w-12 text-white/20 mb-4" />
          )}
          <h3 className="text-white font-bold text-lg mb-2">{emptyLabel}</h3>
        </div>
      ) : (
        matches.map((m, i) => (
          <MatchResultCard key={m.id} match={toScheduleMatch(m)} clickable={i < 15} />
        ))
      )}
    </div>
  );
}
