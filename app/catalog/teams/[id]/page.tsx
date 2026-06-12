import { getTeamById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { SportIcon } from "@/components/catalog/SportIcon";
import {
  Users,
  MapPin,
  Building2,
  Calendar,
  Globe,
  ChevronLeft,
  UserCircle2,
  Shirt,
  TrendingUp,
  Newspaper,
  ArrowRightLeft,
  Medal,
  Clock,
  History
} from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { FavoriteButton } from "@/components/catalog/FavoriteButton";
import { MatchResultCard } from "@/components/schedule/ScheduleRow";
import { TeamFormChart } from "@/components/charts/TeamFormChart";

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getTeamById(id);
  if (!result.success || !result.data) return { title: "Команда не знайдена" };
  return { title: `${result.data.name} | Команда` };
}

const POSITION_LABELS: Record<string, { label: string; color: string }> = {
  GOALKEEPER: { label: "ВАР", color: "#f59e0b" },
  DEFENDER: { label: "ЗАХ", color: "#3b82f6" },
  MIDFIELDER: { label: "ПІВ", color: "#10b981" },
  FORWARD: { label: "НАП", color: "#ee2e24" },
  UNKNOWN: { label: "???", color: "#6b7280" },
};

export default async function TeamDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const currentTab = sp?.tab || "overview";
  
  const result = await getTeamById(id);

  if (!result.success || !result.data) notFound();

  if (result.data.slug && id !== result.data.slug) {
    const { redirect } = await import("next/navigation");
    redirect(`/catalog/teams/${result.data.slug}`);
  }

  const team = result.data;
  const coaches = team.coaches ?? [];
  const players = team.players ?? [];
  const leagues = team.leagues ?? [];

  // Group players by position
  const grouped: Record<string, typeof players> = {};
  for (const p of players) {
    const pos = p.position ?? "UNKNOWN";
    if (!grouped[pos]) grouped[pos] = [];
    grouped[pos].push(p);
  }
  const positionOrder = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD", "UNKNOWN"];

  const finishedMatches = team.matches?.filter((m: any) => m.status === "FINISHED") || [];
  const futureMatches = team.matches?.filter((m: any) => m.status === "SCHEDULED").reverse() || [];

  // Calculate accumulated points for the form chart
  let currentPoints = 0;
  const teamFormChartData = [...finishedMatches].reverse().map((m: any, idx: number) => {
    let pts = 0;
    let result: "W" | "D" | "L" = "D";
    const isHome = m.homeTeamId === team.id;
    if (m.homeScore > m.awayScore) {
      result = isHome ? "W" : "L";
      pts = isHome ? 3 : 0;
    } else if (m.homeScore < m.awayScore) {
      result = isHome ? "L" : "W";
      pts = isHome ? 0 : 3;
    } else {
      result = "D";
      pts = 1;
    }
    currentPoints += pts;
    return {
      matchDay: idx + 1,
      points: currentPoints,
      result,
      opponent: isHome ? m.awayTeam?.name : m.homeTeam?.name,
      score: `${m.homeScore}:${m.awayScore}`
    };
  });

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        href="/catalog/teams"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" />
        Усі команди
      </Link>

      {/* Hero */}
      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-5xl flex-shrink-0">
          <SportImage src={team.logo} alt={team.name} fallback={<SportIcon sportType={team.leagues[0]?.sportType ?? "FOOTBALL"} className="w-10 h-10 text-white/50" />} className="w-16 h-16 object-contain" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {team.shortName && (
              <span className="badge-live">{team.shortName}</span>
            )}
            {leagues.map((l) => (
              <Link key={l.id} href={`/catalog/leagues/${(l as any).slug || l.id}`} className="no-underline">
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

      {/* Tabs Navigation */}
      <div className="flex items-center gap-6 border-b border-white/10 overflow-x-auto scrollbar-none">
        {[
          { id: "overview", label: "Огляд" },
          { id: "news", label: "Новини" },
          { id: "results", label: "Результати" },
          { id: "fixtures", label: "Матчі" },
          { id: "standings", label: "Таблиця" },
          { id: "transfers", label: "Трансфери" },
          { id: "squad", label: "Команда" },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/catalog/teams/${team.slug || team.id}?tab=${t.id}`}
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

      {/* Content Area */}
      <div className="mt-6">
        
        {/* OVERVIEW TAB */}
        {currentTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {team.description && (
                <div className="glass-card p-6">
                  <h3 className="text-white font-bold mb-3">Про команду</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{team.description}</p>
                </div>
              )}
              
              {/* Recent matches block */}
              <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                  <h3 className="text-white font-bold flex items-center gap-2"><History className="h-4 w-4 text-[#ee2e24]" /> Останні результати</h3>
                </div>
                <div className="p-4 space-y-2">
                  {finishedMatches.length === 0 ? (
                    <div className="text-white/40 text-center py-8 text-sm">Останні результати відсутні</div>
                  ) : (
                    finishedMatches.slice(0, 5).map((m: any) => (
                      <MatchResultCard key={m.id} match={m as any} />
                    ))
                  )}
                </div>
              </div>
              
              {/* Form Chart */}
              {teamFormChartData.length > 0 && (
                <div className="glass-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                    <h3 className="text-white font-bold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-[#3b82f6]" /> Форма команди (набрані очки)</h3>
                  </div>
                  <div className="p-4">
                    <TeamFormChart data={teamFormChartData} />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">

              {team.standings && team.standings.length > 0 && (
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

        {/* SQUAD TAB */}
        {currentTab === "squad" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <Shirt className="h-4 w-4 text-[#ee2e24]" />
                <h2 className="text-white font-bold text-lg">Склад</h2>
                <span className="text-white/30 text-sm">({players.length} гравців)</span>
              </div>

              {positionOrder.map((pos) => {
                const group = grouped[pos];
                if (!group || group.length === 0) return null;
                const meta = POSITION_LABELS[pos] ?? { label: pos, color: "#6b7280" };

                return (
                  <div key={pos} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 rounded-full" style={{ background: meta.color }} />
                      <span className="text-xs font-bold tracking-widest uppercase" style={{ color: meta.color }}>
                        {pos === "GOALKEEPER" ? "Воротарі" :
                          pos === "DEFENDER" ? "Захисники" :
                          pos === "MIDFIELDER" ? "Півзахисники" :
                          pos === "FORWARD" ? "Нападники" : "Інші"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.map((player) => {
                        const ext = (player as any).extendedData as any;
                        const rating = ext?.overallRating ?? (player.marketValue ? Math.min(99, Math.round(60 + (player.marketValue / 5000))) : null);
                        const playerNationality = player.nationality || ext?.nationality || team.country || null;
                        
                        return (
                        <Link
                          key={player.id}
                          href={`/catalog/teams/${team.slug || team.id}/players/${player.slug || player.id}`}
                          className="glass-card px-3 py-2.5 flex items-center gap-3 no-underline hover:border-white/20 transition-all group"
                        >
                          {/* Player avatar */}
                          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-white/10 bg-white/5 flex items-center justify-center">
                            <PlayerAvatar
                              src={player.image}
                              alt={player.name}
                              seed={player.id}
                              className="w-10 h-10 object-cover"
                              iconClassName="w-5 h-5"
                            />
                          </div>
                          {/* Rating badge */}
                          <div
                            className="w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-black flex-shrink-0"
                            style={{ background: `${meta.color}22`, color: meta.color }}
                          >
                            {rating ?? meta.label}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-semibold truncate group-hover:text-[#ee2e24] transition-colors">{player.name}</p>
                            {playerNationality && (
                              <p className="text-white/30 text-xs truncate flex items-center gap-1.5 mt-0.5">
                                <Twemoji emoji={getCountryEmoji(playerNationality)} className="w-3.5 h-3.5" />
                                {playerNationality}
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
              {/* Coaches */}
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
        )}

        {/* STANDINGS TAB */}
        {currentTab === "standings" && (
          <div className="space-y-6">
            <h2 className="text-white font-bold text-lg flex items-center gap-2">
              <Medal className="h-5 w-5 text-[#f59e0b]" /> Турнірне становище
            </h2>
            {team.standings && team.standings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {team.standings.map((s) => (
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
                          <div className="text-white/30 text-[10px] uppercase font-bold tracking-widest mt-1">{label}</div>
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
        )}

        {/* TRANSFERS TAB */}
        {currentTab === "transfers" && (() => {
          // Aggregate all player transfers from extendedData
          const allTransfers: { playerName: string; transfer: any }[] = [];
          for (const pl of players) {
            const ext = (pl as any).extendedData as any;
            const trs: any[] = ext?.transfers ?? [];
            trs.forEach(t => allTransfers.push({ playerName: pl.name, transfer: t }));
          }
          allTransfers.sort((a, b) => b.transfer.season?.localeCompare(a.transfer.season ?? '') ?? 0);

          const TYPE_META: Record<string, { label: string; color: string }> = {
            transfer: { label: "Трансфер", color: "#3b82f6" },
            loan:     { label: "Оренда",   color: "#f59e0b" },
            free:     { label: "Вільний",  color: "#10b981" },
            renewal:  { label: "Контракт", color: "#8b5cf6" },
          };

          // Group by season
          const bySeason: Record<string, typeof allTransfers> = {};
          for (const item of allTransfers) {
            const s = item.transfer.season ?? 'Невідомо';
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
                          const meta = TYPE_META[item.transfer.type] ?? TYPE_META.transfer;
                          return (
                            <div key={i} className="grid grid-cols-[1fr_1.2fr_1.2fr_auto] gap-3 px-5 py-3 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors text-sm">
                              <Link href={`/catalog/teams/${team.slug || team.id}/players/${(players.find(p => p.name === item.playerName) as any)?.slug ?? (players.find(p => p.name === item.playerName) as any)?.id ?? '#'}`} className="text-white font-bold truncate hover:text-[#ee2e24] no-underline transition-colors">
                                {item.playerName}
                              </Link>
                              <div className="text-white/50 truncate flex items-center gap-1.5">
                                <span className="text-white/20">←</span>
                                {item.transfer.from}
                              </div>
                              <div className="text-[#10b981] font-black text-sm">
                                {item.transfer.fee}
                              </div>
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap border"
                                    style={{ color: meta.color, borderColor: `${meta.color}40`, backgroundColor: `${meta.color}15` }}>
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
        })()}

        {/* FIXTURES TAB */}
        {currentTab === "fixtures" && (
          <div className="space-y-4 max-w-3xl">
            <h2 className="text-white font-bold text-lg mb-4">Розклад матчів</h2>
            {futureMatches.length === 0 ? (
              <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5">
                <Calendar className="h-12 w-12 text-white/20 mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Немає запланованих матчів</h3>
              </div>
            ) : (
              futureMatches.map((m: any, i: number) => (
                <MatchResultCard key={m.id} match={m as any} clickable={i < 15} />
              ))
            )}
          </div>
        )}

        {/* RESULTS TAB */}
        {currentTab === "results" && (
          <div className="space-y-4 max-w-3xl">
            <h2 className="text-white font-bold text-lg mb-4">Результати матчів</h2>
            {finishedMatches.length === 0 ? (
              <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5">
                <History className="h-12 w-12 text-white/20 mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Немає зіграних матчів</h3>
              </div>
            ) : (
              finishedMatches.map((m: any, i: number) => (
                <MatchResultCard key={m.id} match={m as any} clickable={i < 15} />
              ))
            )}
          </div>
        )}

        {/* STUBS for other tabs */}
        {["news"].includes(currentTab) && (
          <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5 min-h-[300px]">
            {currentTab === "news" && <Newspaper className="h-12 w-12 text-white/20 mb-4" />}
            <h3 className="text-white font-bold text-lg mb-2">
              {currentTab === "news" ? "Останні новини" : "Розділ"}
            </h3>
            <p className="text-white/40 text-sm max-w-sm">
              Цей розділ наразі порожній.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
