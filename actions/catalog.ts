"use server";

import { prisma } from "@/lib/prisma";
import { SportType, PlayerPosition } from "@prisma/client";

import { unstable_cache } from "next/cache";

// --- LEAGUE ACTIONS ---

// --- Local override for tennis logos to avoid DB rate limits ---
function overrideLeagueLogo(league: any) {
  if (!league) return league;
  if (league.name === 'ATP Tour') league.logo = '/images/tennis/atp.svg';
  if (league.name === 'WTA Tour') league.logo = '/images/tennis/wta.svg';
  return league;
}

/**
 * Fetch leagues with optional filtering by sport type or pin status.
 */
async function _getLeagues(params?: {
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

    return { success: true, data: leagues.map(overrideLeagueLogo) };
  } catch (error: any) {
    console.error("[GET_LEAGUES_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch leagues" };
  }
}

export async function getLeagues(params?: { sportType?: SportType; isPinned?: boolean }) {
  const key = `all-leagues-v31-${params?.sportType || 'all'}-${params?.isPinned ?? 'all'}`;
  const cachedGetLeagues = unstable_cache(async () => _getLeagues(params), [key], { revalidate: 300 });
  return cachedGetLeagues();
}

/**
 * Fetch detailed league info including standings for current season and member teams.
 */
async function _getLeagueById(idOrName: string) {
  if (!idOrName) return { success: false, error: "League ID or Name is required" };
  const decoded = decodeURIComponent(idOrName);

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded);
    const league = await prisma.league.findFirst({
      where: isUuid ? {
        OR: [
          { id: decoded },
          { slug: decoded },
          { name: decoded }
        ]
      } : { 
        OR: [
          { slug: decoded },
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
                    id: true, slug: true, name: true,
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
                awayTeam: { select: { id: true, slug: true, name: true, logo: true } }
              },
              orderBy: { startTime: 'desc' }
            }
          },
        },
        teams: {
          select: {
            id: true, slug: true, name: true,
            shortName: true,
            logo: true,
            city: true,
            players: {
              select: {
                id: true, slug: true, name: true, position: true, image: true, extendedData: true, nationality: true
              }
            }
          },
        },
      },
    });

    if (!league) {
      return { success: false, error: "League not found" };
    }

    return { success: true, data: overrideLeagueLogo(league) };
  } catch (error: any) {
    console.error("[GET_LEAGUE_BY_ID_ERROR]", error);
    return { success: false, error: error.message || "Failed to fetch league" };
  }
}

export async function getLeagueById(id: string) {
  return _getLeagueById(id);
}

// --- TEAM ACTIONS ---

/**
 * Fetch teams with search query, league filtering, and pagination.
 */
async function _getTeams(params?: {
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
          leagues: { select: { name: true } },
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

export async function getTeams(params?: { leagueId?: string; search?: string; page?: number; pageSize?: number }) {
  const key = `all-teams-v34-${JSON.stringify(params || {})}`;
  const cachedGetTeams = unstable_cache(async () => _getTeams(params), [key], { revalidate: 300 });
  return cachedGetTeams();
}

/**
 * Fetch detailed team information including players, coaches, current standings, and recent matches.
 */
async function _getTeamById(id: string) {
  if (!id) return { success: false, error: "Team ID is required" };
  const decoded = decodeURIComponent(id);

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded);
    const team = await prisma.team.findFirst({
      where: isUuid ? {
        OR: [
          { id: decoded },
          { slug: decoded }
        ]
      } : { 
        OR: [
          { slug: decoded },
          { name: decoded }
        ]
      },
      select: {
        id: true, slug: true, name: true,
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
            id: true, slug: true, name: true,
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

const cachedGetTeamById = unstable_cache(_getTeamById, ['team-by-id-v33'], { revalidate: 300 });
export async function getTeamById(id: string) {
  return cachedGetTeamById(id);
}

// --- PLAYER ACTIONS ---

/**
 * Fetch players with search query, team filtering, position filtering, and pagination.
 */
async function _getPlayers(params?: {
  teamId?: string;
  position?: PlayerPosition;
  sportType?: SportType;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  try {
    const { teamId, position, sportType, search, page = 1, pageSize = 12 } = params || {};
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
    // if (sportType) {
    //   where.team = {
    //     leagues: {
    //       some: { sportType }
    //     }
    //   };
    // }

    const [players, totalCount] = await prisma.$transaction([
      prisma.player.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          team: {
            select: { id: true, slug: true, name: true, logo: true },
          },
        },
        orderBy: [
          { marketValue: "desc" },
          { name: "asc" }
        ],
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

export async function getPlayers(params?: { teamId?: string; position?: PlayerPosition; sportType?: SportType; search?: string; page?: number; pageSize?: number; }) {
  const key = `all-players-v34-${JSON.stringify(params || {})}`;
  const cachedGetPlayers = unstable_cache(async () => _getPlayers(params), [key], { revalidate: 300 });
  return cachedGetPlayers();
}

/**
 * Fetch detailed player info, their team, and performance statistics across seasons.
 */
async function _getPlayerById(id: string) {
  if (!id) return { success: false, error: "Player ID is required" };
  const decoded = decodeURIComponent(id);

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded);
    const player = await prisma.player.findFirst({
      where: isUuid ? {
        OR: [
          { id: decoded },
          { slug: decoded }
        ]
      } : { 
        OR: [
          { slug: decoded },
          { name: decoded }
        ]
      },
      include: {
        team: {
          select: {
            id: true, slug: true, name: true,
            logo: true,
            leagues: { select: { sportType: true } }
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

const cachedGetPlayerById = unstable_cache(_getPlayerById, ['player-by-id-v30'], { revalidate: 300 });
export async function getPlayerById(id: string) {
  return cachedGetPlayerById(id);
}

// --- MATCH ACTIONS ---

/**
 * Fetch detailed match info, events, results, H2H, and current league standings.
 */
async function _getMatchById(id: string) {
  if (!id) return { success: false, error: "Match ID is required" };

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const match = await prisma.match.findFirst({
      where: isUuid ? {
        OR: [
          { id: id },
          { slug: id }
        ]
      } : { slug: id },
      include: {
        homeTeam: { 
          select: { 
            id: true, slug: true, name: true, shortName: true, logo: true,
            players: { select: { id: true, slug: true, name: true, position: true, shirtNumber: true, image: true }, orderBy: { shirtNumber: 'asc' } }
          } 
        },
        awayTeam: { 
          select: { 
            id: true, slug: true, name: true, shortName: true, logo: true,
            players: { select: { id: true, slug: true, name: true, position: true, shirtNumber: true, image: true }, orderBy: { shirtNumber: 'asc' } }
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

const cachedGetMatchById = unstable_cache(_getMatchById, ['match-by-id'], { revalidate: 60 });
export async function getMatchById(id: string) {
  return cachedGetMatchById(id);
}
