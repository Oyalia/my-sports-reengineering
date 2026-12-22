import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";

const log = createLogger("match-service");

export async function fetchMatchByIdentifier(idOrSlug: string) {
  if (!idOrSlug.trim()) {
    return { success: false as const, error: "Match ID is required" };
  }

  const decoded = decodeURIComponent(idOrSlug);

  try {
    const match = await prisma.match.findFirst({
      where: {
        OR: [{ id: decoded }, { slug: decoded }],
      },
      include: {
        homeTeam: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            logo: true,
            players: {
              select: {
                id: true,
                slug: true,
                name: true,
                position: true,
                shirtNumber: true,
                image: true,
              },
              orderBy: { shirtNumber: "asc" },
            },
          },
        },
        awayTeam: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            logo: true,
            players: {
              select: {
                id: true,
                slug: true,
                name: true,
                position: true,
                shirtNumber: true,
                image: true,
              },
              orderBy: { shirtNumber: "asc" },
            },
          },
        },
        league: { select: { id: true, name: true, country: true, countryCode: true } },
        season: { select: { id: true, name: true } },
        events: { orderBy: { minute: "asc" } },
        result: true,
      },
    });

    if (!match) {
      return { success: false as const, error: "Match not found" };
    }

    const [h2h, standings] = await Promise.all([
      prisma.match.findMany({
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
      }),
      match.seasonId
        ? prisma.standing.findMany({
            where: { seasonId: match.seasonId },
            include: { team: { select: { name: true, shortName: true } } },
            orderBy: [
              { points: "desc" },
              { goalDifference: "desc" },
              { goalsFor: "desc" },
            ],
          })
        : Promise.resolve([]),
    ]);

    return {
      success: true as const,
      data: {
        ...match,
        h2h,
        standings,
      },
    };
  } catch (error) {
    log.error("Failed to fetch match by identifier", { error, identifier: decoded });
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch match",
    };
  }
}
