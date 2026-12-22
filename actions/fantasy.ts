"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/guards";
import {
  calculateRemainingBudget,
  computePlayerFantasyPrice,
  validateFantasyRoster,
} from "@/lib/domain/fantasy";
import {
  deleteFantasyTeamSchema,
  saveFantasyTeamSchema,
  type SaveFantasyTeamInput,
} from "@/lib/validations/fantasy";
import { createLogger } from "@/lib/logger";

const log = createLogger("fantasy-action");

export async function saveFantasyTeam(data: SaveFantasyTeamInput) {
  const auth = await requireAuth();
  if (!auth.ok) {
    return {
      success: false as const,
      error: "Ви повинні увійти в систему, щоб зберегти команду.",
    };
  }

  const parsed = saveFantasyTeamSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Невалідні дані fantasy-команди.",
    };
  }

  const rosterCheck = validateFantasyRoster(parsed.data.players);
  if (!rosterCheck.valid) {
    return { success: false as const, error: rosterCheck.error ?? "Невалідний склад." };
  }

  try {
    const playerIds = parsed.data.players.map((p) => p.playerId);
    const dbPlayers = await prisma.player.findMany({
      where: { id: { in: playerIds } },
      select: { id: true, marketValue: true },
    });

    if (dbPlayers.length !== playerIds.length) {
      return {
        success: false as const,
        error: "Один або декілька обраних гравців не знайдені у базі даних.",
      };
    }

    // Recompute remaining budget server-side instead of trusting client-provided budget
    const prices = dbPlayers.map((p) => computePlayerFantasyPrice(p.marketValue));
    const verifiedBudget = calculateRemainingBudget(prices);
    if (verifiedBudget < 0) {
      return { success: false as const, error: "Перевищено ліміт бюджету!" };
    }

    await prisma.$transaction(async (tx) => {
      const newTeam = await tx.fantasyTeam.create({
        data: {
          userId: auth.user.id,
          name: parsed.data.name,
          formation: parsed.data.formation,
          budget: verifiedBudget,
        },
      });

      await tx.fantasyPick.createMany({
        data: parsed.data.players.map((p) => ({
          fantasyTeamId: newTeam.id,
          playerId: p.playerId,
          positionIndex: p.positionIndex,
          isCaptain: p.isCaptain,
          isViceCaptain: p.isViceCaptain,
          isBench: p.isBench,
        })),
      });
    });

    return { success: true as const };
  } catch (error) {
    log.error("Error saving fantasy team", { error, userId: auth.user.id });
    return {
      success: false as const,
      error: "Помилка при збереженні команди. Спробуйте пізніше.",
    };
  }
}

export async function deleteFantasyTeam(teamId: string) {
  const auth = await requireAuth();
  if (!auth.ok) {
    return { success: false as const, error: "Ви повинні увійти в систему" };
  }

  const parsed = deleteFantasyTeamSchema.safeParse({ teamId });
  if (!parsed.success) {
    return { success: false as const, error: "Невалідний ідентифікатор команди" };
  }

  try {
    const team = await prisma.fantasyTeam.findUnique({
      where: { id: parsed.data.teamId },
    });

    if (!team || team.userId !== auth.user.id) {
      return { success: false as const, error: "Команду не знайдено або у вас немає прав" };
    }

    await prisma.fantasyTeam.delete({ where: { id: parsed.data.teamId } });
    return { success: true as const };
  } catch (error) {
    log.error("Error deleting fantasy team", { error, teamId, userId: auth.user.id });
    return { success: false as const, error: "Помилка при видаленні команди" };
  }
}
