import { SportType } from "@prisma/client";
import { getLeagues } from "@/actions/catalog";
import { Trophy, Globe2, Pin, ChevronRight } from "lucide-react";
import Link from "next/link";
import { SportImage } from "@/components/catalog/SportImage";
import { Twemoji } from "@/components/ui/Twemoji";
import { SportIcon } from "@/components/catalog/SportIcon";

export const metadata = {
  title: "Ліги | Спортивний каталог",
  description: "Перегляд усіх ліг: Прем'єр-ліга, Ла Ліга, Ліга чемпіонів та інших",
};

const SPORT_LABELS: Record<string, { label: string; icon?: React.ReactNode; color: string }> = {
  FOOTBALL:   { label: "Футбол",    icon: <SportIcon sportType="FOOTBALL" className="w-5 h-5" />, color: "#22c55e" },
  BASKETBALL: { label: "Баскетбол", icon: <SportIcon sportType="BASKETBALL" className="w-5 h-5" />, color: "#3b82f6" },
  HOCKEY:     { label: "Хокей",     icon: <SportIcon sportType="HOCKEY" className="w-5 h-5" />, color: "#06b6d4" },
  TENNIS:     { label: "Теніс",     icon: <SportIcon sportType="TENNIS" className="w-5 h-5" />, color: "#f59e0b" },
  VOLLEYBALL: { label: "Волейбол",  icon: <SportIcon sportType="VOLLEYBALL" className="w-5 h-5" />, color: "#ec4899" },
  HANDBALL:   { label: "Гандбол",   icon: <SportIcon sportType="HANDBALL" className="w-5 h-5" />, color: "#8b5cf6" },
  FORMULA1:   { label: "Формула 1", icon: <SportIcon sportType="FORMULA1" className="w-5 h-5" />, color: "#ee2e24" },
};

const SPORT_FILTERS = [
  { key: "",           label: "Всі",        icon: <Globe2 className="w-4 h-4" /> },
  { key: "FOOTBALL",   label: "Футбол",    icon: <SportIcon sportType="FOOTBALL" className="w-4 h-4" /> },
  { key: "BASKETBALL", label: "Баскетбол", icon: <SportIcon sportType="BASKETBALL" className="w-4 h-4" /> },
  { key: "HOCKEY",     label: "Хокей",     icon: <SportIcon sportType="HOCKEY" className="w-4 h-4" /> },
  { key: "TENNIS",     label: "Теніс",     icon: <SportIcon sportType="TENNIS" className="w-4 h-4" /> },
];

interface PageProps {
  searchParams: Promise<{ sport?: string; name?: string }>;
}

export default async function LeaguesPage({ searchParams }: PageProps) {
  const { sport, name } = await searchParams;

  const validSport =
    sport && Object.values(SportType).includes(sport as SportType)
      ? (sport as SportType)
      : undefined;

  const result = await getLeagues(validSport ? { sportType: validSport } : undefined);
  let leagues = result.success ? result.data ?? [] : [];

  // Filter by name if provided
  if (name) {
    const nameLower = name.toLowerCase();
    leagues = leagues.filter((l) => l.name.toLowerCase().includes(nameLower));
  }

  const pinnedLeagues = leagues.filter((l) => l.isPinned);

  // Group all leagues by sport
  const bySport: Record<string, typeof leagues> = {};
  for (const l of leagues) {
    const s = l.sportType ?? "OTHER";
    if (!bySport[s]) bySport[s] = [];
    bySport[s].push(l);
  }

  const currentSportInfo = sport ? SPORT_LABELS[sport] : null;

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
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            {currentSportInfo ? <>{currentSportInfo.icon} {currentSportInfo.label}</> : "Ліги"}
          </h1>
          <p className="text-white/40 text-sm mt-1">
            {leagues.length} {leagues.length === 1 ? "ліга" : "ліг"} знайдено
          </p>
        </div>
      </div>

      {/* Sport filter tabs */}
      <div className="flex flex-wrap gap-2">
        {SPORT_FILTERS.map((f) => {
          const isActive = (sport ?? "") === f.key;
          const href = f.key ? `/catalog/leagues?sport=${f.key}` : "/catalog/leagues";
          return (
            <Link
              key={f.key}
              href={href}
              className={`
                inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium border no-underline transition-all duration-150
                ${isActive
                  ? "bg-[#ee2e24]/15 border-[#ee2e24]/40 text-white"
                  : "bg-white/4 border-white/8 text-white/50 hover:bg-white/8 hover:text-white hover:border-white/20"
                }
              `}
            >
              <span className="flex items-center text-white/70">{f.icon}</span>
              {f.label}
            </Link>
          );
        })}
      </div>

      {/* If no sport filter: show pinned + grouped by sport */}
      {!sport && !name ? (
        <>
          {pinnedLeagues.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Pin className="h-4 w-4 text-[#ee2e24]" />
                <h2 className="text-sm font-bold text-white/70 uppercase tracking-widest">
                  Закріплені ліги
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {pinnedLeagues.map((league) => (
                  <LeagueCard key={league.id} league={league} pinned />
                ))}
              </div>
            </section>
          )}

          {Object.entries(bySport).map(([sportKey, sportLeagues]) => {
            const meta = SPORT_LABELS[sportKey] ?? { label: sportKey, icon: <Trophy className="w-5 h-5" />, color: "#6b7280" };
            return (
              <section key={sportKey} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl text-white/80">{meta.icon}</span>
                    <h2 className="text-lg font-black text-white">{meta.label}</h2>
                    <span className="text-white/30 text-sm">({sportLeagues.length} ліг)</span>
                  </div>
                  <Link
                    href={`/catalog/leagues?sport=${sportKey}`}
                    className="no-underline text-xs text-white/40 hover:text-white/70 transition-colors flex items-center gap-1"
                  >
                    Всі <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {sportLeagues.slice(0, 6).map((league) => (
                    <LeagueCard key={league.id} league={league} />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      ) : (
        /* Filtered view: flat grid */
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-white/40" />
            <h2 className="text-sm font-bold text-white/70 uppercase tracking-widest">
              {currentSportInfo ? `Ліги | ${currentSportInfo.label}` : "Результати пошуку"}
            </h2>
          </div>
          {leagues.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {leagues.map((league) => (
                <LeagueCard key={league.id} league={league} />
              ))}
            </div>
          )}
        </section>
      )}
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
    countryCode?: string | null;
    logo?: string | null;
    sportType: string;
    slug?: string | null;
    _count?: { teams: number; matches: number };
  };
  pinned?: boolean;
}) {
  const sportMeta = SPORT_LABELS[league.sportType] ?? { label: league.sportType, emoji: "🏆", color: "#6b7280" };

  return (
    <Link href={`/catalog/leagues/${league.slug || league.id}`} className="block group no-underline">
      <article className="glass-card p-4 h-full flex flex-col gap-3 relative overflow-hidden">
        {pinned && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#ee2e24] to-transparent" />
        )}

        {/* Logo & sport badge */}
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
            <SportImage src={league.logo} alt={league.name} fallback={league.name.charAt(0)} className="w-8 h-8 object-contain" />
          </div>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5"
            style={{ background: `${sportMeta.color}18`, color: sportMeta.color }}
          >
            {sportMeta.icon} {sportMeta.label}
          </span>
        </div>

        <div className="flex-1">
          <h3 className="text-white font-bold text-base leading-tight mb-0.5 group-hover:text-[#ee2e24] transition-colors">
            {league.name}
          </h3>
          <p className="text-white/40 text-xs font-medium flex items-center gap-1.5">
            {league.countryCode && <Twemoji emoji={league.countryCode} className="w-3.5 h-3.5" />}
            {league.country}
          </p>
        </div>

        {/* Stats & cta */}
        <div className="flex items-center justify-between pt-1 border-t border-white/5">
          <div className="flex gap-2">
            {league._count && (
              <span className="stat-chip">{league._count.teams} команд</span>
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-[#ee2e24] transition-colors" />
        </div>
      </article>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Trophy className="h-12 w-12 text-white/10" />
      <p className="text-white/30 text-sm">Ліги не знайдено</p>
    </div>
  );
}
