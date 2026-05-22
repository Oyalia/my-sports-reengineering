import { getLeagueById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Trophy,
  Users,
  ChevronLeft,
  MapPin,
  Medal,
} from "lucide-react";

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
          {league.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={league.logo}
              alt={league.name}
              className="w-14 h-14 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            "🏆"
          )}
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
            </div>
            <div className="glass-card overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[2rem_1fr_repeat(4,2.5rem)_2.5rem] gap-x-2 px-4 py-2 border-b border-white/5 text-xs text-white/30 font-semibold uppercase tracking-wider">
                <span>#</span>
                <span>Команда</span>
                <span className="text-center">І</span>
                <span className="text-center">В</span>
                <span className="text-center">П</span>
                <span className="text-center">Г</span>
                <span className="text-center font-bold text-white/50">О</span>
              </div>

              {standings.map((row, idx) => (
                <StandingRow key={row.id} row={row} rank={idx + 1} total={standings.length} />
              ))}
            </div>
          </div>
        )}

        {/* Teams sidebar */}
        {league.teams && league.teams.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-white/40" />
              <h2 className="text-white font-bold text-lg">Команди</h2>
            </div>
            <div className="space-y-2">
              {league.teams.map((team) => (
                <Link
                  key={team.id}
                  href={`/catalog/teams/${team.id}`}
                  className="glass-card p-3 flex items-center gap-3 no-underline block"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sm flex-shrink-0">
                    {team.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={team.logo}
                        alt={team.name}
                        className="w-5 h-5 object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      "⚽"
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{team.name}</p>
                    {team.city && (
                      <p className="text-white/30 text-xs truncate">{team.city}</p>
                    )}
                  </div>
                  <ChevronLeft className="h-3.5 w-3.5 text-white/20 rotate-180 flex-shrink-0" />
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
    form?: string | null;
    team: { id: string; name: string; shortName?: string | null; logo?: string | null };
  };
  rank: number;
  total: number;
}) {
  // Highlight top 4 (UCL spots) and bottom 3 (relegation)
  const isTop4 = rank <= 4;
  const isRelegation = rank > total - 3;
  const accentColor = isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "transparent";

  return (
    <div
      className="grid grid-cols-[2rem_1fr_repeat(4,2.5rem)_2.5rem] gap-x-2 px-4 py-2.5 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors items-center"
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <span className="text-sm font-bold text-white/60">{rank}</span>

      <div className="flex items-center gap-2 min-w-0">
        <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center text-xs flex-shrink-0">
          {row.team.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.team.logo}
              alt={row.team.name}
              className="w-4 h-4 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            "🔵"
          )}
        </div>
        <Link
          href={`/catalog/teams/${row.team.id}`}
          className="text-white text-sm font-medium truncate hover:text-[#ee2e24] transition-colors no-underline"
        >
          {row.team.shortName ?? row.team.name}
        </Link>
      </div>

      <span className="text-center text-sm text-white/50">{row.played}</span>
      <span className="text-center text-sm text-white/50">{row.won}</span>
      <span className="text-center text-sm text-white/50">{row.lost}</span>
      <span className="text-center text-sm text-white/40">
        {row.goalsFor}:{row.goalsAgainst}
      </span>
      <span className="text-center text-sm font-bold text-white">{row.points}</span>
    </div>
  );
}
