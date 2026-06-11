import { getPlayers } from "@/actions/catalog";
import Link from "next/link";
import { UserCircle2, MapPin, Flag, ChevronRight, Users } from "lucide-react";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";

export const metadata = {
  title: "Гравці — Спортивний каталог",
  description: "Перегляд усіх гравців: склади, статистика",
};

export default async function PlayersPage() {
  const result = await getPlayers({ pageSize: 50 });
  const players = result.success ? result.data ?? [] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <UserCircle2 className="h-5 w-5 text-green-400" />
            <span className="text-green-400 text-sm font-semibold uppercase tracking-widest">
              Каталог
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Гравці</h1>
          <p className="text-white/40 text-sm mt-1">
            {players.length} гравців у базі даних
          </p>
        </div>
      </div>

      {/* Players grid */}
      {players.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {players.map((player) => (
            <PlayerCard key={player.id} player={player as any} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

// ─── Player Card ──────────────────────────────────────────────────────────────
function PlayerCard({
  player,
}: {
  player: {
    id: string;
    teamId: string;
    name: string;
    position?: string | null;
    nationality?: string | null;
    jerseyNumber?: number | null;
    logo?: string | null;
    team?: { name: string; logo?: string | null };
  };
}) {
  return (
    <Link href={player.teamId ? `/catalog/teams/${player.team?.slug || player.teamId}/players/${player.slug || player.id}` : "#"} className="block group no-underline">
      <article className="glass-card p-5 h-full flex flex-col gap-4 relative overflow-hidden">
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-400/0 to-green-400/0 group-hover:from-green-400/5 group-hover:to-transparent transition-all duration-300 rounded-2xl pointer-events-none" />

        {/* Logo row */}
        <div className="flex items-start justify-between relative">
          <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-2xl flex-shrink-0 transition-transform group-hover:scale-105 overflow-hidden">
            <PlayerAvatar
              src={player.logo}
              alt={player.name}
              seed={player.id}
              className="w-full h-full object-cover"
              iconClassName="w-8 h-8"
            />
          </div>
          {player.jerseyNumber !== null && player.jerseyNumber !== undefined && (
            <span className="text-sm font-bold text-white/40 pt-1">
              #{player.jerseyNumber}
            </span>
          )}
        </div>

        {/* Name & meta */}
        <div className="flex-1 relative">
          <h3 className="text-white font-bold text-base leading-tight mb-0.5 group-hover:text-green-400 transition-colors">
            {player.name}
          </h3>
          {player.position && (
            <span className="text-xs text-white/40 font-semibold tracking-wider uppercase">
              {player.position}
            </span>
          )}

          {/* Nationality */}
          {player.nationality && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-white/40">
              <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-3.5 h-3.5" />
              <span className="truncate">{player.nationality}</span>
            </div>
          )}

          {/* Team */}
          {player.team && (
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-white/30">
              {player.team.logo ? (
                <img src={player.team.logo} alt={player.team.name} className="w-3.5 h-3.5 object-contain opacity-70" />
              ) : (
                <Users className="h-3 w-3 flex-shrink-0" />
              )}
              <span className="truncate">{player.team.name}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end pt-2 border-t border-white/5 relative">
          <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-green-400 transition-colors" />
        </div>
      </article>
    </Link>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <UserCircle2 className="h-12 w-12 text-white/10" />
      <p className="text-white/30 text-sm">Гравців не знайдено</p>
    </div>
  );
}
