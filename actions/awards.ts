"use server";

import { prisma } from "@/lib/prisma";
import { PlayerPosition, Prisma, SportType } from "@prisma/client";
import { createLogger } from "@/lib/logger";

const log = createLogger("awards-action");

export async function getAwardCandidates(sport: SportType, category: string) {
  try {
    const where: Prisma.PlayerWhereInput = {
      team: { leagues: { some: { sportType: sport } } },
    };

    if (category === "BEST_GOALKEEPER") {
      where.position = PlayerPosition.GOALKEEPER;
    } else if (category === "BEST_DEFENDER") {
      where.position = PlayerPosition.DEFENDER;
    } else if (category === "ROOKIE") {
      const twentyOneYearsAgo = new Date();
      twentyOneYearsAgo.setFullYear(twentyOneYearsAgo.getFullYear() - 21);
      // Fixed legacy bug: Player schema field is `birthDate`, not `dateOfBirth`
      where.birthDate = { gte: twentyOneYearsAgo };
    }

    const players = await prisma.player.findMany({
      where,
      take: 6,
      orderBy: { marketValue: "desc" },
      select: {
        id: true,
        name: true,
        image: true,
        position: true,
        team: { select: { name: true, logo: true } },
      },
    });

    return { success: true as const, data: players };
  } catch (error) {
    log.error("Error fetching award candidates", { error, sport, category });
    return { success: false as const, error: "Failed to fetch candidates" };
  }
}
