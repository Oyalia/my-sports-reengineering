import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getPlayerById } from "@/actions/catalog";
import { parsePlayerExtendedData, POSITION_META } from "@/components/players/types";
import { PlayerHeroCard } from "@/components/players/PlayerHeroCard";
import {
  PlayerAttributesSection,
  PlayerFormAndRadar,
} from "@/components/players/PlayerAttributesSection";
import {
  PlayerCareerTable,
  PlayerInjuriesTab,
  PlayerMarketValueSection,
  PlayerNewsEmptyTab,
  PlayerSeasonStatsGrid,
  PlayerTransfersTab,
} from "@/components/players/PlayerHistorySections";

interface Props {
  params: Promise<{ id: string; playerId: string }>;
  searchParams: Promise<{ tab?: string }>;
}

const PROFILE_TABS = [
  { id: "profile", label: "Профіль" },
  { id: "news", label: "Новини" },
  { id: "transfers", label: "Трансфери" },
  { id: "injuries", label: "Історія травм" },
] as const;

export async function generateMetadata({ params }: Props) {
  const { playerId } = await params;
  const result = await getPlayerById(playerId);
  if (!result.success || !result.data) return { title: "Гравець не знайдений" };
  return {
    title: `${result.data.name} | Профіль гравця`,
    description: `Статистика та профіль гравця ${result.data.name}`,
  };
}

export default async function PlayerProfilePage({ params, searchParams }: Props) {
  const { id: teamId, playerId } = await params;
  const sp = await searchParams;
  const currentTab = sp?.tab || "profile";

  const result = await getPlayerById(playerId);
  if (!result.success || !result.data) notFound();

  const player = result.data;
  if (player.slug && playerId !== player.slug) {
    redirect(`/catalog/teams/${player.team?.slug || teamId}/players/${player.slug}`);
  }

  const ext = parsePlayerExtendedData(player.extendedData);
  const sportType = player.team?.leagues?.[0]?.sportType;
  const isBasketball = sportType === "BASKETBALL";
  const isHockey = sportType === "HOCKEY";
  const isTennis = sportType === "TENNIS";
  const isGoalkeeper = player.position === "GOALKEEPER";

  const position = POSITION_META[player.position ?? "UNKNOWN"] ?? POSITION_META.UNKNOWN;
  const careerStats = ext.careerStats ?? [];
  const transferHistory = ext.transfers ?? [];
  const injuries = ext.injuries ?? [];
  const achievements = ext.achievements ?? [];
  const marketValueHistory = ext.marketValueHistory ?? [];
  const rating = ext.overallRating ?? 85;

  const dbStats = player.stats?.[0] ?? null;
  const latestCareer = careerStats[0] ?? null;
  const appearances = latestCareer?.apps ?? dbStats?.appearances ?? 0;

  const primaryLabel = isGoalkeeper
    ? "Сейвів"
    : isBasketball
    ? "Очок"
    : isTennis
    ? "Перемог"
    : "Голів";
  const primaryValue = isGoalkeeper
    ? (latestCareer?.saves ?? 0)
    : (latestCareer?.goals ?? dbStats?.goals ?? 0);

  const secondaryLabel = isGoalkeeper
    ? isHockey
      ? "Очок"
      : "Відбиті пен."
    : isBasketball
    ? "Підбирань"
    : isTennis
    ? "Поразок"
    : "Асистів";
  const secondaryValue = isGoalkeeper
    ? isHockey
      ? (latestCareer?.points ?? 0)
      : (latestCareer?.penaltySaves ?? 0)
    : (latestCareer?.assists ?? dbStats?.assists ?? 0);

  const seasonName = latestCareer?.season || dbStats?.seasonName || "2025/26";
  const minutesPlayed =
    dbStats?.minutesPlayed ?? (appearances ? appearances * (isBasketball ? 30 : 85) : 0);
  const yellowCards = dbStats?.yellowCards ?? Math.floor(appearances * 0.15);
  const redCards = dbStats?.redCards ?? 0;

  return (
    <div className="space-y-8">
      <Link
        href={`/catalog/teams/${player.team?.slug || teamId}`}
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" /> Назад до команди
      </Link>

      <PlayerHeroCard
        player={player}
        position={position}
        rating={rating}
        detailedAttributes={ext.detailedAttributes}
        achievements={achievements}
      />

      <div className="flex items-center gap-6 border-b border-white/10 overflow-x-auto scrollbar-none">
        {PROFILE_TABS.map((t) => (
          <Link
            key={t.id}
            href={`/catalog/teams/${player.team?.slug || teamId}/players/${player.slug || playerId}?tab=${t.id}`}
            className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors no-underline border-b-2 ${
              currentTab === t.id ? "text-white" : "text-white/40 hover:text-white/80"
            }`}
            style={{ borderBottomColor: currentTab === t.id ? position.color : "transparent" }}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {currentTab === "profile" && (
          <div className="space-y-8">
            <PlayerAttributesSection
              detailedAttributes={ext.detailedAttributes}
              positionSuitability={ext.positionSuitability}
              positionColor={position.color}
            />
            <PlayerMarketValueSection history={marketValueHistory} />
            {transferHistory.length > 0 && <PlayerTransfersTab transfers={transferHistory} />}
            <PlayerCareerTable
              careerStats={careerStats}
              isGoalkeeper={isGoalkeeper}
              isBasketball={isBasketball}
              isHockey={isHockey}
              isTennis={isTennis}
            />
            <PlayerFormAndRadar
              recentForm={ext.recentForm}
              detailedAttributes={ext.detailedAttributes}
              positionColor={position.color}
              appearances={appearances}
              primaryStatLabel={primaryLabel}
              primaryStatValue={primaryValue}
              secondaryStatLabel={secondaryLabel}
              secondaryStatValue={secondaryValue}
            />
            <PlayerSeasonStatsGrid
              seasonName={seasonName}
              appearances={appearances}
              primaryLabel={primaryLabel}
              primaryValue={primaryValue}
              secondaryLabel={secondaryLabel}
              secondaryValue={secondaryValue}
              minutesPlayed={minutesPlayed}
              yellowCards={yellowCards}
              redCards={redCards}
              isBasketball={isBasketball}
              isHockey={isHockey}
              isTennis={isTennis}
              latestCareer={latestCareer}
            />
          </div>
        )}

        {currentTab === "news" && <PlayerNewsEmptyTab />}
        {currentTab === "transfers" && <PlayerTransfersTab transfers={transferHistory} />}
        {currentTab === "injuries" && <PlayerInjuriesTab injuries={injuries} />}
      </div>
    </div>
  );
}
