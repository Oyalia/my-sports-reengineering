"use server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/guards";
import { createNewsSchema } from "@/lib/validations/news";
import { createLogger } from "@/lib/logger";

const log = createLogger("news-action");

export async function createNews(data: {
  title: string;
  content: string;
  sportType?: string;
}) {
  const auth = await requireRole(["ADMIN", "CONTENT_MANAGER"]);
  if (!auth.ok) {
    return { success: false as const, error: auth.error };
  }

  const parsed = createNewsSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Заповніть обов'язкові поля",
    };
  }

  try {
    await prisma.news.create({
      data: {
        title: parsed.data.title,
        content: parsed.data.content,
        sportType: parsed.data.sportType ?? null,
        status: "PENDING",
        authorId: auth.user.id,
      },
    });

    return { success: true as const };
  } catch (error) {
    log.error("News creation failed", { error, userId: auth.user.id });
    return { success: false as const, error: "Помилка при створенні новини" };
  }
}
