"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function saveFantasyTeam(data: {
  name: string;
  formation: string;
  budget: number;
  players: { playerId: string; positionIndex: number; isCaptain: boolean; isViceCaptain: boolean; isBench: boolean }[];
}) {
  try {
    const session = await getServerSession(authOptions);
    
    // For now, if no session, we can just return a fake success or require auth
    const userId = (session?.user as any)?.id;
    if (!userId) {
      return { success: false, error: "Ви повинні увійти в систему, щоб зберегти команду." };
    }

    // Validate budget
    if (data.budget < 0) {
      return { success: false, error: "Перевищено ліміт бюджету!" };
    }

    if (![15, 8, 4, 2].includes(data.players.length)) {
      return { success: false, error: "Необхідно обрати правильну кількість гравців для цього виду спорту." };
    }

    // Use a transaction to create new team
    await prisma.$transaction(async (tx) => {
      const newTeam = await tx.fantasyTeam.create({
        data: {
          userId,
          name: data.name,
          formation: data.formation,
          budget: data.budget,
        }
      });
      
      await tx.fantasyPick.createMany({
        data: data.players.map(p => ({
          fantasyTeamId: newTeam.id,
          playerId: p.playerId,
          positionIndex: p.positionIndex,
          isCaptain: p.isCaptain,
          isViceCaptain: p.isViceCaptain,
          isBench: p.isBench,
        }))
      });
    });

    return { success: true };
  } catch (error) {
    console.error("Error saving team:", error);
    return { success: false, error: "Помилка при збереженні команди. Спробуйте пізніше." };
  }
}

export async function deleteFantasyTeam(teamId: string) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;
    if (!userId) {
      return { success: false, error: "Ви повинні увійти в систему" };
    }

    const team = await prisma.fantasyTeam.findUnique({
      where: { id: teamId }
    });

    if (!team || team.userId !== userId) {
      return { success: false, error: "Команду не знайдено або у вас немає прав" };
    }

    await prisma.fantasyTeam.delete({
      where: { id: teamId }
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting team:", error);
    return { success: false, error: "Помилка при видаленні команди" };
  }
}
