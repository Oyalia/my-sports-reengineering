import type { Prisma, SportType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";

const log = createLogger("league-service");

const TENNIS_LOGO_OVERRIDES: Record<string, string> = {
  "ATP Tour": "/images/tennis/atp.svg",
  "WTA Tour": "/images/tennis/wta.svg",
};

export function applyLeagueLogoOverride<T extends { name: string; logo: string | null }>(
  league: T
): T {
  const override = TENNIS_LOGO_OVERRIDES[league.name];
  if (!override) return league;
  return { ...league, logo: override };
}

export interface GetLeaguesParams {
  sportType?: SportType;
  isPinned?: boolean;
}

export async function fetchLeagues(params?: GetLeaguesParams) {
  try {
    const where: Prisma.LeagueWhereInput = {};
    if (params?.sportType) where.sportType = params.sportType;
    if (typeof params?.isPinned === "boolean") where.isPinned = params.isPinned;

    const leagues = await prisma.league.findMany({
      where,
      include: {
        sport: true,
        _count: {
          select: { teams: true, matches: true },
        },
      },
      orderBy: { isPinned: "desc" },
    });

    return {
      success: true as const,
      data: leagues.map(applyLeagueLogoOverride),
    };
  } catch (error) {
    log.error("Failed to fetch leagues", { error, params });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch leagues",
    };
  }
}

export async function fetchLeagueByIdentifier(idOrSlugOrName: string) {
  if (!idOrSlugOrName.trim()) {
    return { success: false as const, error: "League ID or Name is required" };
  }

  const decoded = decodeURIComponent(idOrSlugOrName);

  try {
    const league = await prisma.league.findFirst({
      where: {
        OR: [{ id: decoded }, { slug: decoded }, { name: decoded }],
      },
      include: {
        sport: true,
        seasons: {
          include: {
            standings: {
              include: {
                team: {
                  select: {
                    id: true,
                    slug: true,
                    name: true,
                    shortName: true,
                    logo: true,
                    country: true,
                  },
                },
              },
              orderBy: [
                { points: "desc" },
                { goalDifference: "desc" },
                { goalsFor: "desc" },
              ],
            },
            matches: {
              include: {
                homeTeam: { select: { id: true, slug: true, name: true, logo: true } },
                awayTeam: { select: { id: true, slug: true, name: true, logo: true } },
              },
              orderBy: { startTime: "desc" },
              take: 60,
            },
          },
        },
        teams: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            logo: true,
            city: true,
            players: {
              select: {
                id: true,
                slug: true,
                name: true,
                position: true,
                image: true,
                extendedData: true,
                nationality: true,
              },
            },
          },
        },
      },
    });

    if (!league) {
      return { success: false as const, error: "League not found" };
    }

    return {
      success: true as const,
      data: applyLeagueLogoOverride(league),
    };
  } catch (error) {
    log.error("Failed to fetch league by identifier", { error, identifier: decoded });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch league",
    };
  }
}
