import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, MapPin, Users } from "lucide-react";
import { getLeagueById } from "@/actions/catalog";
import { SportImage } from "@/components/catalog/SportImage";
import { Twemoji } from "@/components/ui/Twemoji";
import {
  computeSplitStandings,
  LeagueMatchesTab,
  LeagueOverviewTab,
  LeagueStandingsTab,
  LeagueStatsTab,
  type LeagueSeasonItem,
  type LeagueTeamWithPlayers,
} from "@/components/league/LeagueDetailTabs";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const LEAGUE_TABS = [
  { id: "overview", label: "Огляд" },
  { id: "results", label: "Результати" },
  { id: "fixtures", label: "Матчі" },
  { id: "standings", label: "Турнірна таблиця" },
  { id: "stats", label: "Статистика" },
  { id: "archive", label: "Архів" },
] as const;

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getLeagueById(id);
  if (!result.success || !result.data) return { title: "Ліга не знайдена" };
  return { title: `${result.data.name} | Ліга` };
}

export default async function LeagueDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const search = await searchParams;
  const seasonParam = typeof search.season === "string" ? search.season : undefined;
  const tab = typeof search.tab === "string" ? search.tab : "standings";
  const subtab = typeof search.subtab === "string" ? search.subtab : "overall";

  const result = await getLeagueById(id);
  if (!result.success || !result.data) notFound();

  const league = result.data;
  if (league.slug && id !== league.slug) {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(search)) {
      if (typeof v === "string") query.set(k, v);
    }
    const qs = query.toString();
    redirect(`/catalog/leagues/${league.slug}${qs ? `?${qs}` : ""}`);
  }

  const seasons = [...(league.seasons as unknown as LeagueSeasonItem[])].sort((a, b) =>
    b.name.localeCompare(a.name)
  );
  const currentSeason = seasonParam
    ? seasons.find((s) => s.name === seasonParam)
    : seasons.find((s) => s.isCurrent) || seasons[0];

  if (!currentSeason) notFound();

  const leagueKey = league.slug || league.id;
  const seasonQuery = seasonParam ? `&season=${encodeURIComponent(seasonParam)}` : "";
  const standings = currentSeason.standings;
  const matches = currentSeason.matches;
  const finishedMatches = matches.filter((m) => m.status === "FINISHED");
  const scheduledMatches = matches.filter((m) => m.status !== "FINISHED");

  const displayedStandings =
    subtab === "home"
      ? computeSplitStandings(standings, matches, "home")
      : subtab === "away"
      ? computeSplitStandings(standings, matches, "away")
      : standings;

  const teams = league.teams as unknown as LeagueTeamWithPlayers[];

  return (
    <div className="space-y-6">
      <Link
        href="/catalog/leagues"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" /> Усі ліги
      </Link>

      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 relative overflow-hidden">
        <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl flex-shrink-0 z-10">
          <SportImage src={league.logo} alt={league.name} fallback="🏆" className="w-14 h-14 object-contain" />
        </div>
        <div className="flex-1 z-10">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase flex items-center gap-3">
            {league.countryCode && <Twemoji emoji={league.countryCode} className="w-8 h-8" />}
            {league.name}
          </h1>
          <div className="flex flex-wrap gap-3 mt-4 text-sm font-medium text-white/60">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#ee2e24]" /> {league.country}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#ee2e24]" /> {teams.length} команд
            </span>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 text-white">
              Сезон {currentSeason.name}
            </span>
          </div>
        </div>
      </div>

      <div className="flex overflow-x-auto scrollbar-hide border-b border-white/10">
        {LEAGUE_TABS.map((t) => (
          <Link
            key={t.id}
            href={`/catalog/leagues/${leagueKey}?tab=${t.id}${seasonQuery}`}
            className={`px-5 py-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors border-b-2 ${
              tab === t.id
                ? "text-[#ee2e24] border-[#ee2e24]"
                : "text-white/40 border-transparent hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          {tab === "overview" && (
            <LeagueOverviewTab
              leagueSlugOrId={leagueKey}
              seasonQuery={seasonQuery}
              standings={standings}
              finishedMatches={finishedMatches}
            />
          )}

          {tab === "results" && (
            <LeagueMatchesTab
              title="Останні результати"
              emptyLabel="Немає зіграних матчів"
              matches={finishedMatches}
              showScore
            />
          )}

          {tab === "fixtures" && (
            <LeagueMatchesTab
              title="Розклад матчів"
              emptyLabel="Немає запланованих матчів"
              matches={scheduledMatches}
              showScore={false}
            />
          )}

          {tab === "standings" && (
            <LeagueStandingsTab
              leagueSlugOrId={leagueKey}
              sportType={league.sportType}
              seasonQuery={seasonQuery}
              subtab={subtab}
              standings={displayedStandings}
            />
          )}

          {tab === "stats" && (
            <LeagueStatsTab
              leagueSlugOrId={leagueKey}
              sportType={league.sportType}
              seasonQuery={seasonQuery}
              subtab={subtab}
              teams={teams}
            />
          )}

          {tab === "archive" && (
            <div className="glass-card p-6">
              <h3 className="text-white font-bold mb-4">Архів сезонів</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {seasons.map((s) => (
                  <Link
                    key={s.id}
                    href={`/catalog/leagues/${leagueKey}?season=${encodeURIComponent(s.name)}`}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      s.name === currentSeason.name
                        ? "border-[#ee2e24] bg-[#ee2e24]/10 text-white"
                        : "border-white/10 bg-white/5 text-white/50 hover:bg-white/10 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <div className="text-lg font-black">{s.name}</div>
                    {s.isCurrent && (
                      <div className="text-[#ee2e24] text-xs font-bold mt-1 uppercase">Поточний</div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="hidden lg:block space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-white font-bold flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-[#ee2e24]" /> Команди ліги
            </h3>
            <div className="space-y-1.5 max-h-[800px] overflow-y-auto pr-1 scrollbar-thin">
              {teams.map((team) => (
                <Link
                  key={team.id}
                  href={`/catalog/teams/${team.slug || team.id}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group"
                >
                  <SportImage src={team.logo} alt={team.name} fallback="T" className="w-6 h-6 object-contain" />
                  <span className="text-white/70 text-sm group-hover:text-white transition-colors truncate">
                    {team.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
