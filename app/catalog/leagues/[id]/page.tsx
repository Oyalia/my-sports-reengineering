import { getLeagueById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Trophy, Users, ChevronLeft, MapPin, Medal, ChevronRight } from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getLeagueById(id);
  if (!result.success || !result.data) return { title: "Ліга не знайдена" };
  return { title: `${result.data.name} — Ліга` };
}

export default async function LeagueDetailPage({ params }: Props) {
  const { id } = await params;
  const result = await getLeagueById(id);

  if (!result.success || !result.data) notFound();

  const league = result.data;
  const currentSeason = league.seasons?.[0];
  const standings = currentSeason?.standings ?? [];

  return (
    <div className="space-y-8">
      {/* Back button */}
      <Link
        href="/catalog/leagues"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" />
        Усі ліги
      </Link>

      {/* League hero */}
      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl flex-shrink-0">
          <SportImage src={league.logo} alt={league.name} fallback="🏆" className="w-14 h-14 object-contain" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {league.name}
          </h1>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="stat-chip flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {league.country}
            </span>
            <span className="stat-chip flex items-center gap-1">
              <Users className="h-3 w-3" />
              {league.teams?.length ?? 0} команд
            </span>
            {currentSeason && (
              <span className="stat-chip">
                Сезон {currentSeason.name}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Standings table */}
        {standings.length > 0 && (
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <Medal className="h-4 w-4 text-[#ee2e24]" />
              <h2 className="text-white font-bold text-lg">Турнірна таблиця</h2>
              <span className="text-white/30 text-sm">{currentSeason?.name}</span>
            </div>

            <div className="glass-card overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[2.5rem_1fr_repeat(3,3rem)_3.5rem_3.5rem] gap-x-2 px-4 py-3 border-b border-white/10 text-xs text-white/30 font-bold uppercase tracking-wider">
                <span>#</span>
                <span>Команда</span>
                <span className="text-center">Іграшки</span>
                <span className="text-center">Перемог</span>
                <span className="text-center">Нічийних</span>
                <span className="text-center">Голи</span>
                <span className="text-center text-white/50">Очки</span>
              </div>

              {standings.map((row, idx) => (
                <StandingRow key={row.id} row={row} rank={idx + 1} total={standings.length} />
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 px-1 pt-1">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-blue-500" />
                <span className="text-white/30 text-xs">Ліга чемпіонів</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-[#ee2e24]" />
                <span className="text-white/30 text-xs">Вибування</span>
              </div>
            </div>
          </div>
        )}

        {/* Teams sidebar */}
        {league.teams && league.teams.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-white/40" />
              <h2 className="text-white font-bold text-lg">Команди</h2>
              <span className="text-white/30 text-sm">({league.teams.length})</span>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
              {league.teams.map((team) => (
                <Link
                  key={team.id}
                  href={`/catalog/teams/${team.id}`}
                  className="glass-card p-3 flex items-center gap-3 no-underline hover:border-white/20 transition-all group"
                >
                  {/* Larger logo */}
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 p-1">
                    <SportImage
                      src={team.logo}
                      alt={team.name}
                      fallback={team.name.substring(0, 2).toUpperCase()}
                      className="w-8 h-8 object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate group-hover:text-[#ee2e24] transition-colors">
                      {team.name}
                    </p>
                    {team.city && (
                      <p className="text-white/30 text-xs truncate">{team.city}</p>
                    )}
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-white/20 flex-shrink-0 group-hover:text-white/50 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Standing Row ─────────────────────────────────────────────────────────────
function StandingRow({
  row,
  rank,
  total,
}: {
  row: {
    id: string;
    position: number;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
    team: { id: string; name: string; shortName?: string | null; logo?: string | null };
  };
  rank: number;
  total: number;
}) {
  const isTop4 = rank <= 4;
  const isRelegation = rank > total - 3;
  const accentColor = isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "transparent";
  const gd = row.goalsFor - row.goalsAgainst;

  return (
    <div
      className="grid grid-cols-[2.5rem_1fr_repeat(3,3rem)_3.5rem_3.5rem] gap-x-2 px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/[0.04] transition-colors items-center"
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      {/* Rank */}
      <span
        className="text-sm font-black"
        style={{ color: isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "rgba(255,255,255,0.4)" }}
      >
        {rank}
      </span>

      {/* Team — logo + FULL NAME */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/[0.08] flex items-center justify-center flex-shrink-0 p-0.5">
          <SportImage
            src={row.team.logo}
            alt={row.team.name}
            fallback={row.team.name.substring(0, 2).toUpperCase()}
            className="w-6 h-6 object-contain"
          />
        </div>
        <Link
          href={`/catalog/teams/${row.team.id}`}
          className="text-white text-sm font-semibold truncate hover:text-[#ee2e24] transition-colors no-underline"
        >
          {/* Always show full name — no shortName */}
          {row.team.name}
        </Link>
      </div>

      {/* Stats */}
      <span className="text-center text-sm text-white/50 tabular-nums">{row.played}</span>
      <span className="text-center text-sm text-white/50 tabular-nums">{row.won}</span>
      <span className="text-center text-sm text-white/50 tabular-nums">{row.drawn}</span>

      {/* Goal diff */}
      <span className={`text-center text-sm tabular-nums font-medium ${gd > 0 ? "text-green-400" : gd < 0 ? "text-red-400" : "text-white/30"}`}>
        {gd > 0 ? `+${gd}` : gd}
      </span>

      {/* Points */}
      <span className="text-center text-sm font-black text-white tabular-nums">{row.points}</span>
    </div>
  );
}
