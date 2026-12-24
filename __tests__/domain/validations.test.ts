import { updateMatchScoreSchema, updateNewsStatusSchema, updateUserRoleSchema } from "@/lib/validations/admin";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { getPlayersQuerySchema, getTeamsQuerySchema, searchApiQuerySchema } from "@/lib/validations/catalog";
import { saveFantasyTeamSchema } from "@/lib/validations/fantasy";
import { createNewsSchema } from "@/lib/validations/news";
import { liqPayWebhookPayloadSchema } from "@/lib/validations/webhook";
import { getAllowedCorsOrigin, getAppBaseUrl, getEnv, isProduction } from "@/lib/env";

describe("Centralized Zod Validation Schemas & Env Helpers", () => {
  it("validates admin schemas", () => {
    expect(
      updateMatchScoreSchema.safeParse({
        matchId: "m1",
        homeScore: 2,
        awayScore: 1,
        status: "FINISHED",
      }).success
    ).toBe(true);
    expect(
      updateMatchScoreSchema.safeParse({
        matchId: "m1",
        homeScore: -1,
        awayScore: 0,
        status: "LIVE",
      }).success
    ).toBe(false);
    expect(updateNewsStatusSchema.safeParse({ newsId: "n1", status: "APPROVED" }).success).toBe(true);
    expect(updateUserRoleSchema.safeParse({ userId: "u1", role: "ADMIN" }).success).toBe(true);
  });

  it("validates auth, news, catalog, fantasy, and webhook schemas", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success).toBe(true);
    expect(registerSchema.safeParse({ name: "Al", email: "a@b.com", password: "password123" }).success).toBe(true);
    expect(createNewsSchema.safeParse({ title: "Big Match Preview", content: "Long enough match preview text here.", sportType: "" }).success).toBe(true);
    expect(createNewsSchema.safeParse({ title: "Hi", content: "Short" }).success).toBe(false);
    expect(getTeamsQuerySchema.parse({}).pageSize).toBe(10);
    expect(getPlayersQuerySchema.parse({}).pageSize).toBe(20);
    expect(searchApiQuerySchema.safeParse({ q: "Arsenal" }).success).toBe(true);
    expect(searchApiQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(liqPayWebhookPayloadSchema.safeParse({ status: "success", order_id: "sub_u_1234567890" }).success).toBe(true);
    expect(
      saveFantasyTeamSchema.safeParse({
        name: "My FC",
        formation: "4-3-3",
        budget: 1000,
        players: [
          { playerId: "p1", positionIndex: 0, isCaptain: true, isViceCaptain: false, isBench: false },
          { playerId: "p2", positionIndex: 1, isCaptain: false, isViceCaptain: true, isBench: false },
        ],
      }).success
    ).toBe(true);
  });

  it("resolves environment defaults and base URLs safely", () => {
    const env = getEnv({ NODE_ENV: "test", PORT: "4000" });
    expect(env.PORT).toBe(4000);
    expect(env.PRISMA_LOG_QUERIES).toBe(false);
    expect(isProduction({ NODE_ENV: "production" })).toBe(true);
    expect(isProduction({ NODE_ENV: "development" })).toBe(false);
    expect(getAppBaseUrl({ NODE_ENV: "test", NEXT_PUBLIC_APP_URL: "https://mysports.ua/" })).toBe(
      "https://mysports.ua"
    );
    expect(getAppBaseUrl({ NODE_ENV: "test", VERCEL_URL: "preview.vercel.app" })).toBe(
      "https://preview.vercel.app"
    );
    expect(getAllowedCorsOrigin({ NODE_ENV: "test", CORS_ORIGIN: "https://app.mysports.ua" })).toBe(
      "https://app.mysports.ua"
    );
  });
});
