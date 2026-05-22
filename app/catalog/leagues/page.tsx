import { getLeagues } from "@/actions/catalog";
import { Trophy, Globe2, Pin, ChevronRight } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Ліги — Спортивний каталог",
  description: "Перегляд усіх ліг: Прем'єр-ліга, Ла Ліга, Ліга чемпіонів та інших",
};

const SPORT_LABELS: Record<string, string> = {
  FOOTBALL: "⚽ Футбол",
  BASKETBALL: "🏀 Баскетбол",
  TENNIS: "🎾 Теніс",
  HOCKEY: "🏒 Хокей",
  VOLLEYBALL: "🏐 Волейбол",
  HANDBALL: "🤾 Гандбол",
  SNOOKER: "🎱 Снукер",
  FORMULA1: "🏎️ Формула 1",
};

export default async function LeaguesPage() {
  const result = await getLeagues();

  const leagues = result.success ? result.data ?? [] : [];
  const pinnedLeagues = leagues.filter((l) => l.isPinned);
  const otherLeagues = leagues.filter((l) => !l.isPinned);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-5 w-5 text-[#ee2e24]" />
            <span className="text-[#ee2e24] text-sm font-semibold uppercase tracking-widest">
              Каталог
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Ліги</h1>
          <p className="text-white/40 text-sm mt-1">
            {leagues.length} ліг у базі даних
          </p>
        </div>
      </div>

      {/* Pinned leagues */}
      {pinnedLeagues.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Pin className="h-4 w-4 text-[#ee2e24]" />
            <h2 className="text-sm font-bold text-white/70 uppercase tracking-widest">
              Закріплені ліги
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {pinnedLeagues.map((league) => (
              <LeagueCard key={league.id} league={league} pinned />
            ))}
          </div>
        </section>
      )}

      {/* All other leagues */}
      {otherLeagues.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-white/40" />
            <h2 className="text-sm font-bold text-white/70 uppercase tracking-widest">
              Всі ліги
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {otherLeagues.map((league) => (
              <LeagueCard key={league.id} league={league} />
            ))}
          </div>
        </section>
      )}

      {leagues.length === 0 && <EmptyState />}
    </div>
  );
}

// ─── League Card Component ────────────────────────────────────────────────────
function LeagueCard({
  league,
  pinned = false,
}: {
  league: {
    id: string;
    name: string;
    country: string;
    logo?: string | null;
    sportType: string;
    _count?: { teams: number; matches: number };
  };
  pinned?: boolean;
}) {
  const sportLabel = SPORT_LABELS[league.sportType] ?? league.sportType;

  return (
    <Link href={`/catalog/leagues/${league.id}`} className="block group no-underline">
      <article className="glass-card p-4 h-full flex flex-col gap-3 relative overflow-hidden">
        {/* Pinned accent top border */}
        {pinned && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#ee2e24] to-transparent" />
        )}

        {/* Logo & sport badge */}
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
            {league.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={league.logo}
                alt={league.name}
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              "🏆"
            )}
          </div>
          <span className="text-xs text-white/40 font-medium">
            {sportLabel.split(" ")[0]}
          </span>
        </div>

        {/* Name & country */}
        <div className="flex-1">
          <h3 className="text-white font-bold text-base leading-tight mb-0.5 group-hover:text-[#ee2e24] transition-colors">
            {league.name}
          </h3>
          <p className="text-white/40 text-xs font-medium">{league.country}</p>
        </div>

        {/* Stats & cta */}
        <div className="flex items-center justify-between pt-1 border-t border-white/5">
          <div className="flex gap-2">
            {league._count && (
              <>
                <span className="stat-chip">{league._count.teams} команд</span>
              </>
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-[#ee2e24] transition-colors" />
        </div>
      </article>
    </Link>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Trophy className="h-12 w-12 text-white/10" />
      <p className="text-white/30 text-sm">Ліги не знайдено</p>
    </div>
  );
}
