import { z } from "zod";
import { SportType } from "@prisma/client";

export const createNewsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Заголовок повинен містити мінімум 5 символів")
    .max(200, "Заголовок занадто довгий"),
  content: z
    .string()
    .trim()
    .min(20, "Текст новини повинен містити мінімум 20 символів")
    .max(20_000, "Текст новини занадто довгий"),
  sportType: z
    .union([z.nativeEnum(SportType), z.literal("")])
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
});

export type CreateNewsInput = z.input<typeof createNewsSchema>;
