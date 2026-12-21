import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1).optional(),
  NEXTAUTH_SECRET: z.string().min(1).optional(),
  NEXTAUTH_URL: z.string().url().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
  VERCEL_URL: z.string().min(1).optional(),
  CORS_ORIGIN: z.string().min(1).optional(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  PRISMA_LOG_QUERIES: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  LIQPAY_PUBLIC_KEY: z.string().min(1).optional(),
  LIQPAY_PRIVATE_KEY: z.string().min(1).optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function getEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}

export function isProduction(source: NodeJS.ProcessEnv = process.env): boolean {
  return source.NODE_ENV === "production";
}

export function getAppBaseUrl(source: NodeJS.ProcessEnv = process.env): string {
  if (source.NEXT_PUBLIC_APP_URL) return source.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  if (source.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${source.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, "");
  }
  if (source.VERCEL_URL) return `https://${source.VERCEL_URL}`.replace(/\/+$/, "");
  if (source.NEXTAUTH_URL) return source.NEXTAUTH_URL.replace(/\/+$/, "");
  return `http://localhost:${source.PORT || "3000"}`;
}

export function getAllowedCorsOrigin(source: NodeJS.ProcessEnv = process.env): string {
  if (source.CORS_ORIGIN) return source.CORS_ORIGIN;
  return getAppBaseUrl(source);
}
