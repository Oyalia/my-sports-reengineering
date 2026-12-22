"use server";

import { revalidatePath } from "next/cache";
import type { MatchStatus, NewsStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth/guards";
import {
  entityIdSchema,
  updateMatchScoreSchema,
  updateNewsStatusSchema,
  updateUserRoleSchema,
} from "@/lib/validations/admin";
import { createLogger } from "@/lib/logger";

const log = createLogger("admin-action");

export async function updateNewsStatus(newsId: string, status: NewsStatus) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = updateNewsStatusSchema.safeParse({ newsId, status });
  if (!parsed.success) {
    return { success: false as const, error: "Невалідні параметри оновлення новини" };
  }

  try {
    await prisma.news.update({
      where: { id: parsed.data.newsId },
      data: { status: parsed.data.status },
    });
    revalidatePath("/admin/news-moderation");
    revalidatePath("/content/news/my-posts");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to update news status", { error, newsId, status });
    return { success: false as const, error: "Помилка оновлення статусу" };
  }
}

export async function updateUserRole(userId: string, role: UserRole) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = updateUserRoleSchema.safeParse({ userId, role });
  if (!parsed.success) {
    return { success: false as const, error: "Невалідні параметри ролі" };
  }

  if (parsed.data.userId === auth.user.id && parsed.data.role !== "ADMIN") {
    return { success: false as const, error: "Не можна понизити власну роль адміністратора" };
  }

  try {
    await prisma.user.update({
      where: { id: parsed.data.userId },
      data: { role: parsed.data.role },
    });
    revalidatePath("/admin/users");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to update user role", { error, userId, role });
    return { success: false as const, error: "Помилка оновлення ролі" };
  }
}

export async function deleteUser(userId: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = entityIdSchema.safeParse(userId);
  if (!parsed.success) {
    return { success: false as const, error: "Невалідний ідентифікатор користувача" };
  }

  if (parsed.data === auth.user.id) {
    return { success: false as const, error: "Не можна видалити власний обліковий запис" };
  }

  try {
    await prisma.user.delete({ where: { id: parsed.data } });
    revalidatePath("/admin/users");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to delete user", { error, userId });
    return {
      success: false as const,
      error: "Помилка видалення користувача. Можливо, він має зв'язані дані.",
    };
  }
}

export async function deleteNews(newsId: string) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = entityIdSchema.safeParse(newsId);
  if (!parsed.success) {
    return { success: false as const, error: "Невалідний ідентифікатор новини" };
  }

  try {
    const news = await prisma.news.findUnique({ where: { id: parsed.data } });
    if (!news) return { success: false as const, error: "Не знайдено" };

    if (auth.user.role !== "ADMIN" && news.authorId !== auth.user.id) {
      return { success: false as const, error: "Forbidden" };
    }

    await prisma.news.delete({ where: { id: parsed.data } });
    revalidatePath("/admin/news-moderation");
    revalidatePath("/content/news/my-posts");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to delete news", { error, newsId });
    return { success: false as const, error: "Помилка видалення" };
  }
}

export async function updateMatchScore(
  matchId: string,
  homeScore: number,
  awayScore: number,
  status: MatchStatus
) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = updateMatchScoreSchema.safeParse({ matchId, homeScore, awayScore, status });
  if (!parsed.success) {
    return { success: false as const, error: "Невалідні дані рахунку або статусу матчу" };
  }

  try {
    await prisma.match.update({
      where: { id: parsed.data.matchId },
      data: {
        homeScore: parsed.data.homeScore,
        awayScore: parsed.data.awayScore,
        status: parsed.data.status,
      },
    });
    revalidatePath("/admin/matches");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to update match score", { error, matchId });
    return { success: false as const, error: "Помилка оновлення матчу" };
  }
}

export async function deleteMatch(matchId: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false as const, error: auth.error };

  const parsed = entityIdSchema.safeParse(matchId);
  if (!parsed.success) {
    return { success: false as const, error: "Невалідний ідентифікатор матчу" };
  }

  try {
    await prisma.match.delete({ where: { id: parsed.data } });
    revalidatePath("/admin/matches");
    return { success: true as const };
  } catch (error) {
    log.error("Failed to delete match", { error, matchId });
    return {
      success: false as const,
      error: "Помилка видалення матчу. Можливо існують залежні події.",
    };
  }
}
