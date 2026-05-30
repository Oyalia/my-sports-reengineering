"use server";

import { prisma } from "@/lib/prisma";
import { SportType, PlayerPosition } from "@prisma/client";

// --- LEAGUE ACTIONS ---

/**
 * Fetch leagues with optional filtering by sport type or pin status.
 */
export async function getLeagues(params?: {
  sportType?: SportType;
  isPinned?: boolean;
}) {
  try {
    const { sportType, isPinned } = params || {};
    const where: any = {};

    if (sportType) {
      where.sportType = sportType;
    }
    if (typeof isPinned === "boolean") {
      where.isPinned = isPinned;
    }

    const leagues = await prisma.league.findMany({
      where,
      include: {
        sport: true,
        _count: {
          select: { teams: true, matches: true },
        },
      },
      orderBy: {
        isPinned: "desc",
      },
    });

    return { success: true, data: leagues };
  } catch (error: any) {
    console.error("[GET_LEAGUES_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch leagues" };
  }
}

/**
 * Fetch detailed league info including standings for current season and member teams.
 */
export async function getLeagueById(idOrName: string) {
  if (!idOrName) return { success: false, error: "League ID or Name is required" };
  const decoded = decodeURIComponent(idOrName);

  try {
    const league = await prisma.league.findFirst({
      where: {
        OR: [
          { id: decoded },
          { name: decoded }
        ]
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
                    name: true,
                    shortName: true,
                    logo: true,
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
                homeTeam: { select: { id: true, name: true, logo: true } },
                awayTeam: { select: { id: true, name: true, logo: true } }
              },
              orderBy: { startTime: 'desc' }
            }
          },
        },
        teams: {
          select: {
            id: true,
            name: true,
            shortName: true,
            logo: true,
            city: true,
          },
        },
      },
    });

    if (!league) {
      return { success: false, error: "League not found" };
    }

    return { success: true, data: league };
  } catch (error: any) {
    console.error("[GET_LEAGUE_BY_ID_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch league" };
  }
}

// --- TEAM ACTIONS ---

/**
 * Fetch teams with search query, league filtering, and pagination.
 */
export async function getTeams(params?: {
  leagueId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  try {
    const { leagueId, search, page = 1, pageSize = 10 } = params || {};
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (leagueId) {
      where.leagues = {
        some: { id: leagueId },
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortName: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
      ];
    }

    const [teams, totalCount] = await prisma.$transaction([
      prisma.team.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          _count: {
            select: { players: true },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.team.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      success: true,
      data: teams,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
    };
  } catch (error: any) {
    console.error("[GET_TEAMS_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch teams" };
  }
}

/**
 * Fetch detailed team information including players, coaches, current standings, and recent matches.
 */
export async function getTeamById(id: string) {
  if (!id) return { success: false, error: "Team ID is required" };

  try {
    const team = await prisma.team.findFirst({
      where: {
        OR: [
          { id: id },
          { slug: id }
        ]
      },
      select: {
        id: true,
        name: true,
        shortName: true,
        slug: true,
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
            name: true,
            slug: true,
            position: true,
            shirtNumber: true,
            nationality: true,
            height: true,
            weight: true,
            marketValue: true,
            image: true,
            extendedData: true, // needed for transfers tab
          },
          orderBy: [
            { position: "asc" },
            { shirtNumber: "asc" },
          ],
        },
        standings: {
          select: {
            id: true, position: true, played: true, won: true,
            drawn: true, lost: true, goalsFor: true, goalsAgainst: true,
            goalDifference: true, points: true,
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
      return { success: false, error: "Team not found" };
    }

    // Fetch recent and upcoming matches for the team separately to avoid huge payloads
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { homeTeamId: team.id },
          { awayTeamId: team.id },
        ],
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
      success: true,
      data: {
        ...team,
        matches,
      },
    };
  } catch (error: any) {
    console.error("[GET_TEAM_BY_ID_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch team" };
  }
}

// --- PLAYER ACTIONS ---

/**
 * Fetch players with search query, team filtering, position filtering, and pagination.
 */
export async function getPlayers(params?: {
  teamId?: string;
  position?: PlayerPosition;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  try {
    const { teamId, position, search, page = 1, pageSize = 12 } = params || {};
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (teamId) {
      where.teamId = teamId;
    }
    if (position) {
      where.position = position;
    }
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const [players, totalCount] = await prisma.$transaction([
      prisma.player.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          team: {
            select: { name: true, logo: true },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.player.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      success: true,
      data: players,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
    };
  } catch (error: any) {
    console.error("[GET_PLAYERS_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch players" };
  }
}

/**
 * Fetch detailed player info, their team, and performance statistics across seasons.
 */
export async function getPlayerById(id: string) {
  if (!id) return { success: false, error: "Player ID is required" };

  try {
    const player = await prisma.player.findFirst({
      where: {
        OR: [
          { id: id },
          { slug: id }
        ]
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            logo: true,
          },
        },
        stats: {
          orderBy: { seasonName: "desc" },
        },
      },
    });

    if (!player) {
      return { success: false, error: "Player not found" };
    }

    return { success: true, data: player };
  } catch (error: any) {
    console.error("[GET_PLAYER_BY_ID_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch player" };
  }
}

// --- MATCH ACTIONS ---

/**
 * Fetch detailed match info, events, results, H2H, and current league standings.
 */
export async function getMatchById(id: string) {
  if (!id) return { success: false, error: "Match ID is required" };

  try {
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: { 
          select: { 
            id: true, name: true, shortName: true, logo: true,
            players: { select: { id: true, name: true, position: true, shirtNumber: true, image: true }, orderBy: { shirtNumber: 'asc' } }
          } 
        },
        awayTeam: { 
          select: { 
            id: true, name: true, shortName: true, logo: true,
            players: { select: { id: true, name: true, position: true, shirtNumber: true, image: true }, orderBy: { shirtNumber: 'asc' } }
          } 
        },
        league: { select: { id: true, name: true, country: true, countryCode: true } },
        season: { select: { id: true, name: true } },
        events: { orderBy: { minute: "asc" } },
        result: true,
      },
    });

    if (!match) {
      return { success: false, error: "Match not found" };
    }

    // Fetch H2H (past matches between these two teams)
    const h2h = await prisma.match.findMany({
      where: {
        status: "FINISHED",
        OR: [
          { homeTeamId: match.homeTeamId, awayTeamId: match.awayTeamId },
          { homeTeamId: match.awayTeamId, awayTeamId: match.homeTeamId },
        ],
        id: { not: match.id },
      },
      include: {
        homeTeam: { select: { name: true } },
        awayTeam: { select: { name: true } },
        league: { select: { name: true } },
      },
      orderBy: { startTime: "desc" },
      take: 5,
    });

    // Fetch Standings for this season
    const standings = await prisma.standing.findMany({
      where: { seasonId: match.seasonId! },
      include: { team: { select: { name: true, shortName: true } } },
      orderBy: [
        { points: "desc" },
        { goalDifference: "desc" },
        { goalsFor: "desc" },
      ],
    });

    return {
      success: true,
      data: {
        ...match,
        h2h,
        standings,
      },
    };
  } catch (error: any) {
    console.error("[GET_MATCH_BY_ID_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch match" };
  }
}
