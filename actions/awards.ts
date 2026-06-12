"use server";

import { prisma } from "@/lib/prisma";
import { SportType, PlayerPosition } from "@prisma/client";

export async function getAwardCandidates(sport: SportType, category: string) {
  try {
    let where: any = { team: { leagues: { some: { sportType: sport } } } };
    
    // Adjust logic based on category
    if (category === "BEST_GOALKEEPER") {
      where.position = PlayerPosition.GOALKEEPER;
    } else if (category === "BEST_DEFENDER") {
      where.position = PlayerPosition.DEFENDER;
    } else if (category === "ROOKIE") {
      // Find players younger than 21
      const twentyOneYearsAgo = new Date();
      twentyOneYearsAgo.setFullYear(twentyOneYearsAgo.getFullYear() - 21);
      where.dateOfBirth = { gte: twentyOneYearsAgo };
    }

    const players = await prisma.player.findMany({
      where,
      take: 6,
      orderBy: { marketValue: "desc" }, // Highest market value usually correlates to best players
      select: {
        id: true,
        name: true,
        image: true,
        position: true,
        team: { select: { name: true, logo: true } },
      }
    });

    return { success: true, data: players };
  } catch (error) {
    console.error("Error fetching award candidates:", error);
    return { success: false, error: "Failed to fetch candidates" };
  }
}
