import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";

const log = createLogger("team-service");

export interface GetTeamsParams {
  leagueId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function fetchTeams(params?: GetTeamsParams) {
  try {
    const page = Math.max(1, params?.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, params?.pageSize ?? 10));
    const skip = (page - 1) * pageSize;

    const where: Prisma.TeamWhereInput = {};
    if (params?.leagueId) {
      where.leagues = { some: { id: params.leagueId } };
    }
    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: "insensitive" } },
        { shortName: { contains: params.search, mode: "insensitive" } },
        { city: { contains: params.search, mode: "insensitive" } },
      ];
    }

    const [teams, totalCount] = await prisma.$transaction([
      prisma.team.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          leagues: { select: { name: true } },
          _count: { select: { players: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.team.count({ where }),
    ]);

    return {
      success: true as const,
      data: teams,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  } catch (error) {
    log.error("Failed to fetch teams", { error, params });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch teams",
    };
  }
}

export async function fetchTeamByIdentifier(idOrSlugOrName: string) {
  if (!idOrSlugOrName.trim()) {
    return { success: false as const, error: "Team ID is required" };
  }

  const decoded = decodeURIComponent(idOrSlugOrName);

  try {
    const team = await prisma.team.findFirst({
      where: {
        OR: [{ id: decoded }, { slug: decoded }, { name: decoded }],
      },
      select: {
        id: true,
        slug: true,
        name: true,
        shortName: true,
        logo: true,
        country: true,
        city: true,
        stadium: true,
        foundedYear: true,
        website: true,
        description: true,
        coaches: { select: { id: true, name: true, nationality: true, image: true } },
        players: {
          select: {
            id: true,
            slug: true,
            name: true,
            position: true,
            shirtNumber: true,
            nationality: true,
            height: true,
            weight: true,
            marketValue: true,
            image: true,
            extendedData: true,
          },
          orderBy: [{ position: "asc" }, { shirtNumber: "asc" }],
        },
        standings: {
          select: {
            id: true,
            position: true,
            played: true,
            won: true,
            drawn: true,
            lost: true,
            goalsFor: true,
            goalsAgainst: true,
            goalDifference: true,
            points: true,
            season: {
              select: {
                name: true,
                league: { select: { name: true, logo: true } },
              },
            },
          },
          take: 5,
        },
        leagues: {
          select: { id: true, name: true, logo: true, sportType: true },
        },
      },
    });

    if (!team) {
      return { success: false as const, error: "Team not found" };
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [{ homeTeamId: team.id }, { awayTeamId: team.id }],
      },
      include: {
        homeTeam: { select: { name: true, logo: true, shortName: true } },
        awayTeam: { select: { name: true, logo: true, shortName: true } },
        league: { select: { name: true } },
      },
      orderBy: { startTime: "desc" },
      take: 40,
    });

    return {
      success: true as const,
      data: {
        ...team,
        matches,
      },
    };
  } catch (error) {
    log.error("Failed to fetch team by identifier", { error, identifier: decoded });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch team",
    };
  }
}
