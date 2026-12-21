import { z } from "zod";
import { MatchStatus, NewsStatus, UserRole } from "@prisma/client";

export const entityIdSchema = z.string().trim().min(1, "ID is required").max(128);

export const updateNewsStatusSchema = z.object({
  newsId: entityIdSchema,
  status: z.nativeEnum(NewsStatus),
});

export const updateUserRoleSchema = z.object({
  userId: entityIdSchema,
  role: z.nativeEnum(UserRole),
});

export const updateMatchScoreSchema = z.object({
  matchId: entityIdSchema,
  homeScore: z.number().int().min(0, "Score cannot be negative").max(300),
  awayScore: z.number().int().min(0, "Score cannot be negative").max(300),
  status: z.nativeEnum(MatchStatus),
});
