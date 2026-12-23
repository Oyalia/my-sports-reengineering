import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Building2,
  Calendar,
  ChevronLeft,
  Globe,
  History,
  MapPin,
  Medal,
  Newspaper,
  TrendingUp,
} from "lucide-react";
import { getTeamById } from "@/actions/catalog";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { SportIcon } from "@/components/catalog/SportIcon";
import { SportImage } from "@/components/catalog/SportImage";
import { FavoriteButton } from "@/components/catalog/FavoriteButton";
import { MatchResultCard } from "@/components/schedule/ScheduleRow";
import { TeamFormChart } from "@/components/charts/TeamFormChart";
import {
  buildTeamFormChartData,
  TeamMatchesListTab,
  TeamSquadTab,
  TeamStandingsTab,
  TeamTransfersTab,
  toScheduleMatch,
  type TeamDetailMatch,
} from "@/components/team/TeamDetailTabs";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

const TEAM_TABS = [
  { id: "overview", label: "Огляд" },
  { id: "news", label: "Новини" },
  { id: "results", label: "Результати" },
  { id: "fixtures", label: "Матчі" },
  { id: "standings", label: "Таблиця" },
  { id: "transfers", label: "Трансфери" },
  { id: "squad", label: "Команда" },
] as const;

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getTeamById(id);
  if (!result.success || !result.data) return { title: "Команда не знайдена" };
  return { title: `${result.data.name} | Команда` };
}

export default async function TeamDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const currentTab = sp?.tab || "overview";

  const result = await getTeamById(id);
  if (!result.success || !result.data) notFound();

  if (result.data.slug && id !== result.data.slug) {
    redirect(`/catalog/teams/${result.data.slug}`);
  }

  const team = result.data;
  const teamKey = team.slug || team.id;
  const matches = (team.matches ?? []) as unknown as TeamDetailMatch[];
  const finishedMatches = matches.filter((m) => m.status === "FINISHED");
  const futureMatches = [...matches.filter((m) => m.status === "SCHEDULED")].reverse();
  const teamFormChartData = buildTeamFormChartData(finishedMatches, team.id);

  return (
    <div className="space-y-6">
      <Link
        href="/catalog/teams"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" /> Усі команди
      </Link>

      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-5xl flex-shrink-0">
          <SportImage
            src={team.logo}
            alt={team.name}
            fallback={
              <SportIcon
                sportType={team.leagues[0]?.sportType ?? "FOOTBALL"}
                className="w-10 h-10 text-white/50"
              />
            }
            className="w-16 h-16 object-contain"
          />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {team.shortName && <span className="badge-live">{team.shortName}</span>}
            {team.leagues.map((l) => (
              <Link key={l.id} href={`/catalog/leagues/${l.id}`} className="no-underline">
                <span className="stat-chip text-xs hover:border-white/30 transition-colors">
                  {l.name}
                </span>
              </Link>
            ))}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
            {team.name}
          </h1>

          <div className="flex flex-wrap gap-2 mt-3 items-center">
            <FavoriteButton
              item={{ id: team.id, type: "team", name: team.name, logo: team.logo ?? undefined }}
            />
            {team.city && (
              <span className="stat-chip flex items-center gap-1">
                {team.country ? (
                  <Twemoji emoji={getCountryEmoji(team.country)} className="w-3.5 h-3.5" />
                ) : (
                  <MapPin className="h-3 w-3" />
                )}
                {team.city} {team.country ? `, ${team.country}` : ""}
              </span>
            )}
            {team.stadium && (
              <span className="stat-chip flex items-center gap-1">
                <Building2 className="h-3 w-3" /> {team.stadium}
              </span>
            )}
            {team.foundedYear && (
              <span className="stat-chip flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {team.foundedYear}
              </span>
            )}
            {team.website && (
              <a
                href={team.website}
                target="_blank"
                rel="noopener noreferrer"
                className="stat-chip flex items-center gap-1 no-underline hover:border-white/30 transition-colors"
              >
                <Globe className="h-3 w-3" /> Офіційний сайт
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-white/10 overflow-x-auto scrollbar-none">
        {TEAM_TABS.map((t) => (
          <Link
            key={t.id}
            href={`/catalog/teams/${teamKey}?tab=${t.id}`}
            className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors no-underline ${
              currentTab === t.id
                ? "text-white border-b-2 border-[#ee2e24]"
                : "text-white/40 hover:text-white/80 border-b-2 border-transparent"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {currentTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {team.description && (
                <div className="glass-card p-6">
                  <h3 className="text-white font-bold mb-3">Про команду</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{team.description}</p>
                </div>
              )}

              <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <History className="h-4 w-4 text-[#ee2e24]" /> Останні результати
                  </h3>
                </div>
                <div className="p-4 space-y-2">
                  {finishedMatches.length === 0 ? (
                    <div className="text-white/40 text-center py-8 text-sm">
                      Останні результати відсутні
                    </div>
                  ) : (
                    finishedMatches
                      .slice(0, 5)
                      .map((m) => <MatchResultCard key={m.id} match={toScheduleMatch(m)} />)
                  )}
                </div>
              </div>

              {teamFormChartData.length > 0 && (
                <div className="glass-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-[#3b82f6]" /> Форма команди (набрані очки)
                    </h3>
                  </div>
                  <div className="p-4">
                    <TeamFormChart data={teamFormChartData} />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {team.standings.length > 0 && (
                <div className="glass-card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Medal className="h-4 w-4 text-[#f59e0b]" />
                    <h2 className="text-white font-bold">Позиція в лізі</h2>
                  </div>
                  {team.standings.map((s) => (
                    <div key={s.id} className="flex justify-between items-center mb-3 last:mb-0">
                      <span className="text-white/60 text-sm">{s.season?.league?.name}</span>
                      <span className="text-xl font-black text-white">#{s.position}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === "squad" && (
          <TeamSquadTab
            teamSlugOrId={teamKey}
            teamCountry={team.country}
            players={team.players}
            coaches={team.coaches}
          />
        )}

        {currentTab === "standings" && <TeamStandingsTab standings={team.standings} />}

        {currentTab === "transfers" && (
          <TeamTransfersTab teamSlugOrId={teamKey} players={team.players} />
        )}

        {currentTab === "fixtures" && (
          <TeamMatchesListTab
            title="Розклад матчів"
            emptyLabel="Немає запланованих матчів"
            icon="calendar"
            matches={futureMatches}
          />
        )}

        {currentTab === "results" && (
          <TeamMatchesListTab
            title="Результати матчів"
            emptyLabel="Немає зіграних матчів"
            icon="history"
            matches={finishedMatches}
          />
        )}

        {currentTab === "news" && (
          <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5 min-h-[300px]">
            <Newspaper className="h-12 w-12 text-white/20 mb-4" />
            <h3 className="text-white font-bold text-lg mb-2">Останні новини</h3>
            <p className="text-white/40 text-sm max-w-sm">Цей розділ наразі порожній.</p>
          </div>
        )}
      </div>
    </div>
  );
}
