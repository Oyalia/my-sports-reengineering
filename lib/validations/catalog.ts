import { z } from "zod";
import { PlayerPosition, SportType } from "@prisma/client";

export const getLeaguesQuerySchema = z.object({
  sportType: z.nativeEnum(SportType).optional(),
  isPinned: z.boolean().optional(),
});

export const getTeamsQuerySchema = z.object({
  leagueId: z.string().trim().min(1).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(10),
});

export const getPlayersQuerySchema = z.object({
  teamId: z.string().trim().min(1).optional(),
  position: z.nativeEnum(PlayerPosition).optional(),
  sportType: z.nativeEnum(SportType).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(200).default(20),
});

export const searchApiQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
});
