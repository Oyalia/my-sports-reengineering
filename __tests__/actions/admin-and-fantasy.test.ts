import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth, requireRole } from "@/lib/auth/guards";
import { deleteMatch, deleteUser, updateMatchScore, updateNewsStatus, updateUserRole } from "@/actions/admin";
import { deleteFantasyTeam, saveFantasyTeam } from "@/actions/fantasy";
import { getAwardCandidates } from "@/actions/awards";
import { createNews } from "@/actions/news";

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

jest.mock("@/lib/auth/guards", () => ({
  requireAdmin: jest.fn(),
  requireAuth: jest.fn(),
  requireRole: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: { update: jest.fn(), delete: jest.fn() },
    news: { update: jest.fn(), create: jest.fn(), findUnique: jest.fn(), delete: jest.fn() },
    match: { update: jest.fn(), delete: jest.fn() },
    player: { findMany: jest.fn() },
    fantasyTeam: { findUnique: jest.fn(), delete: jest.fn(), create: jest.fn() },
    $transaction: jest.fn(),
  },
}));

describe("Server Actions Security & Business Rules", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("blocks admin self-demotion and self-deletion", async () => {
    (requireAdmin as jest.Mock).mockResolvedValue({
      ok: true,
      user: { id: "admin-1", role: "ADMIN", tier: "PREMIUM", name: "Admin", email: "a@a.com" },
    });

    const demote = await updateUserRole("admin-1", "USER");
    expect(demote.success).toBe(false);
    expect(prisma.user.update).not.toHaveBeenCalled();

    const selfDel = await deleteUser("admin-1");
    expect(selfDel.success).toBe(false);
    expect(prisma.user.delete).not.toHaveBeenCalled();
  });

  it("validates admin match scores and news statuses via Zod", async () => {
    (requireAdmin as jest.Mock).mockResolvedValue({
      ok: true,
      user: { id: "admin-1", role: "ADMIN", tier: "PREMIUM", name: "Admin", email: "a@a.com" },
    });

    const badScore = await updateMatchScore("m1", -5, 2, "FINISHED");
    expect(badScore.success).toBe(false);

    (prisma.news.update as jest.Mock).mockResolvedValue({});
    const okNews = await updateNewsStatus("n1", "APPROVED");
    expect(okNews.success).toBe(true);

    (prisma.match.delete as jest.Mock).mockResolvedValue({});
    const okMatchDel = await deleteMatch("m1");
    expect(okMatchDel.success).toBe(true);
  });

  it("recomputes fantasy budget server-side and rejects tampered client budgets", async () => {
    (requireAuth as jest.Mock).mockResolvedValue({
      ok: true,
      user: { id: "u1", role: "USER", tier: "PREMIUM", name: "User", email: "u@u.com" },
    });

    // 8 expensive players each max-clamped to 25,000 -> total 200,000 > 100,000 budget!
    const expensivePlayers = Array.from({ length: 8 }, (_, i) => ({
      id: `p-${i}`,
      marketValue: 500_000,
    }));
    (prisma.player.findMany as jest.Mock).mockResolvedValue(expensivePlayers);

    const res = await saveFantasyTeam({
      name: "Tampered Team",
      formation: "BASKETBALL_STANDARD",
      budget: 99_999, // Forged by malicious client!
      players: expensivePlayers.map((p, idx) => ({
        playerId: p.id,
        positionIndex: idx,
        isCaptain: idx === 0,
        isViceCaptain: idx === 1,
        isBench: idx >= 5,
      })),
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("бюджет");
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("prevents deleting another user's fantasy team", async () => {
    (requireAuth as jest.Mock).mockResolvedValue({
      ok: true,
      user: { id: "u1", role: "USER", tier: "FREE", name: "User", email: "u@u.com" },
    });
    (prisma.fantasyTeam.findUnique as jest.Mock).mockResolvedValue({ id: "ft1", userId: "u2" });

    const res = await deleteFantasyTeam("ft1");
    expect(res.success).toBe(false);
    expect(prisma.fantasyTeam.delete).not.toHaveBeenCalled();
  });

  it("queries Player.birthDate (fixed bug) for ROOKIE award candidates", async () => {
    (prisma.player.findMany as jest.Mock).mockResolvedValue([]);
    const res = await getAwardCandidates("FOOTBALL", "ROOKIE");
    expect(res.success).toBe(true);
    expect(prisma.player.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          birthDate: expect.objectContaining({ gte: expect.any(Date) }),
        }),
      })
    );
  });

  it("enforces role guard and Zod validation in createNews", async () => {
    (requireRole as jest.Mock).mockResolvedValue({ ok: false, error: "Forbidden", status: 403 });
    expect((await createNews({ title: "Valid title", content: "Long enough news article body content." })).success).toBe(false);

    (requireRole as jest.Mock).mockResolvedValue({
      ok: true,
      user: { id: "cm1", role: "CONTENT_MANAGER", tier: "FREE", name: "CM", email: "cm@a.com" },
    });
    (prisma.news.create as jest.Mock).mockResolvedValue({});
    const created = await createNews({
      title: "Champions League Final Preview",
      content: "Comprehensive tactical breakdown of the upcoming final match.",
      sportType: "FOOTBALL",
    });
    expect(created.success).toBe(true);
  });
});
