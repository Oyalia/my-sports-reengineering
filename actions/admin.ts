"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UserRole, NewsStatus, MatchStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) return false;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user?.role === "ADMIN";
}

export async function updateNewsStatus(newsId: string, status: NewsStatus) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return { success: false, error: "Forbidden" };

  try {
    await prisma.news.update({
      where: { id: newsId },
      data: { status }
    });
    revalidatePath("/admin/news-moderation");
    revalidatePath("/content/news/my-posts");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка оновлення статусу" };
  }
}

export async function updateUserRole(userId: string, role: UserRole) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return { success: false, error: "Forbidden" };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role }
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка оновлення ролі" };
  }
}

export async function deleteUser(userId: string) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return { success: false, error: "Forbidden" };

  try {
    await prisma.user.delete({
      where: { id: userId }
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка видалення користувача. Можливо, він має зв'язані дані." };
  }
}

export async function deleteNews(newsId: string) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) return { success: false, error: "Unauthorized" };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { success: false, error: "Forbidden" };

  try {
    const news = await prisma.news.findUnique({ where: { id: newsId } });
    if (!news) return { success: false, error: "Не знайдено" };

    if (user.role !== "ADMIN" && news.authorId !== user.id) {
      return { success: false, error: "Forbidden" };
    }

    await prisma.news.delete({ where: { id: newsId } });
    revalidatePath("/admin/news-moderation");
    revalidatePath("/content/news/my-posts");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка видалення" };
  }
}

export async function updateMatchScore(matchId: string, homeScore: number, awayScore: number, status: MatchStatus) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return { success: false, error: "Forbidden" };

  try {
    await prisma.match.update({
      where: { id: matchId },
      data: { homeScore, awayScore, status }
    });
    revalidatePath("/admin/matches");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка оновлення матчу" };
  }
}

export async function deleteMatch(matchId: string) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return { success: false, error: "Forbidden" };

  try {
    await prisma.match.delete({
      where: { id: matchId }
    });
    revalidatePath("/admin/matches");
    return { success: true };
  } catch (e) {
    return { success: false, error: "Помилка видалення матчу. Можливо існують залежні події." };
  }
}
