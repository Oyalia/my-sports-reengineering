import { z } from "zod";

export const fantasyPickSchema = z.object({
  playerId: z.string().trim().min(1, "Player ID is required"),
  positionIndex: z.number().int().min(0).max(20),
  isCaptain: z.boolean(),
  isViceCaptain: z.boolean(),
  isBench: z.boolean(),
});

export const saveFantasyTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Назва команди повинна містити мінімум 2 символи")
    .max(60, "Назва команди не може перевищувати 60 символів"),
  formation: z
    .string()
    .trim()
    .min(2)
    .max(20),
  budget: z.number().int().min(0, "Перевищено ліміт бюджету!"),
  players: z.array(fantasyPickSchema).min(2).max(15),
});

export const deleteFantasyTeamSchema = z.object({
  teamId: z.string().trim().min(1, "Team ID is required"),
});

export type SaveFantasyTeamInput = z.infer<typeof saveFantasyTeamSchema>;
