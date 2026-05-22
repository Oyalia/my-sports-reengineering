import { getTeams } from "@/actions/catalog";
import Link from "next/link";
import { Users, MapPin, Building2, ChevronRight, Sword } from "lucide-react";

export const metadata = {
  title: "Команди — Спортивний каталог",
  description: "Перегляд усіх команд: склади, тренери, статистика",
};

export default async function TeamsPage() {
  const result = await getTeams({ pageSize: 50 });
  const teams = result.success ? result.data ?? [] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-5 w-5 text-[#3b82f6]" />
            <span className="text-[#3b82f6] text-sm font-semibold uppercase tracking-widest">
              Каталог
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Команди</h1>
          <p className="text-white/40 text-sm mt-1">
            {teams.length} команд у базі даних
          </p>
        </div>
      </div>

      {/* Teams grid */}
      {teams.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

// ─── Team Card ────────────────────────────────────────────────────────────────
function TeamCard({
  team,
}: {
  team: {
    id: string;
    name: string;
    shortName?: string | null;
    logo?: string | null;
    country?: string | null;
    city?: string | null;
    stadium?: string | null;
    foundedYear?: number | null;
    _count?: { players: number };
  };
}) {
  return (
    <Link href={`/catalog/teams/${team.id}`} className="block group no-underline">
      <article className="glass-card p-5 h-full flex flex-col gap-4 relative overflow-hidden">
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#3b82f6]/0 to-[#3b82f6]/0 group-hover:from-[#3b82f6]/5 group-hover:to-transparent transition-all duration-300 rounded-2xl pointer-events-none" />

        {/* Logo row */}
        <div className="flex items-start justify-between relative">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl flex-shrink-0 transition-transform group-hover:scale-105">
            {team.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={team.logo}
                alt={team.name}
                className="w-10 h-10 object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <Sword className="h-6 w-6 text-white/30" />
            )}
          </div>
          {team.foundedYear && (
            <span className="text-xs text-white/25 font-medium pt-1">
              /{team.foundedYear}
            </span>
          )}
        </div>

        {/* Name & meta */}
        <div className="flex-1 relative">
          <h3 className="text-white font-bold text-base leading-tight mb-0.5 group-hover:text-[#3b82f6] transition-colors">
            {team.name}
          </h3>
          {team.shortName && (
            <span className="text-xs text-white/30 font-semibold tracking-wider uppercase">
              {team.shortName}
            </span>
          )}

          {/* Location */}
          {(team.city || team.country) && (
            <div className="flex items-center gap-1 mt-2 text-xs text-white/35">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{team.city || team.country}</span>
            </div>
          )}

          {/* Stadium */}
          {team.stadium && (
            <div className="flex items-center gap-1 mt-1 text-xs text-white/25">
              <Building2 className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{team.stadium}</span>
            </div>
          )}
        </div>

        {/* Footer stats */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5 relative">
          {team._count ? (
            <span className="stat-chip flex items-center gap-1">
              <Users className="h-3 w-3" />
              {team._count.players} гравців
            </span>
          ) : (
            <span />
          )}
          <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-[#3b82f6] transition-colors" />
        </div>
      </article>
    </Link>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Users className="h-12 w-12 text-white/10" />
      <p className="text-white/30 text-sm">Команди не знайдено</p>
    </div>
  );
}
