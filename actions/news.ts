"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SportType } from "@prisma/client";

export async function createNews(data: {
  title: string;
  sportType: string;
  content: string;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (user?.role !== "CONTENT_MANAGER" && user?.role !== "ADMIN") {
      return { success: false, error: "Forbidden" };
    }

    if (!data.title || !data.content) {
      return { success: false, error: "Заповніть обов'язкові поля" };
    }

    await prisma.news.create({
      data: {
        title: data.title,
        content: data.content,
        sportType: data.sportType ? (data.sportType as SportType) : null,
        status: "PENDING",
        authorId: session.user.id
      }
    });

    return { success: true };
  } catch (error) {
    console.error("News creation error:", error);
    return { success: false, error: "Помилка при створенні новини" };
  }
}
