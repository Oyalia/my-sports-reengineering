import type { PlayerPosition, Prisma, SportType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";

const log = createLogger("player-service");

export interface GetPlayersParams {
  teamId?: string;
  position?: PlayerPosition;
  sportType?: SportType;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function fetchPlayers(params?: GetPlayersParams) {
  try {
    const page = Math.max(1, params?.page ?? 1);
    const pageSize = Math.min(200, Math.max(1, params?.pageSize ?? 12));
    const skip = (page - 1) * pageSize;

    const where: Prisma.PlayerWhereInput = {};
    if (params?.teamId) where.teamId = params.teamId;
    if (params?.position) where.position = params.position;
    if (params?.search) {
      where.name = { contains: params.search, mode: "insensitive" };
    }
    if (params?.sportType) {
      where.team = {
        leagues: { some: { sportType: params.sportType } },
      };
    }

    const [players, totalCount] = await prisma.$transaction([
      prisma.player.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          team: { select: { id: true, slug: true, name: true, logo: true } },
        },
        orderBy: [{ marketValue: "desc" }, { name: "asc" }],
      }),
      prisma.player.count({ where }),
    ]);

    return {
      success: true as const,
      data: players,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  } catch (error) {
    log.error("Failed to fetch players", { error, params });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch players",
    };
  }
}

export async function fetchPlayerByIdentifier(idOrSlugOrName: string) {
  if (!idOrSlugOrName.trim()) {
    return { success: false as const, error: "Player ID is required" };
  }

  const decoded = decodeURIComponent(idOrSlugOrName);

  try {
    const player = await prisma.player.findFirst({
      where: {
        OR: [{ id: decoded }, { slug: decoded }, { name: decoded }],
      },
      include: {
        team: {
          select: {
            id: true,
            slug: true,
            name: true,
            logo: true,
            leagues: { select: { sportType: true } },
          },
        },
        stats: {
          orderBy: { seasonName: "desc" },
        },
      },
    });

    if (!player) {
      return { success: false as const, error: "Player not found" };
    }

    return {
      success: true as const,
      data: player,
    };
  } catch (error) {
    log.error("Failed to fetch player by identifier", { error, identifier: decoded });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch player",
    };
  }
}
