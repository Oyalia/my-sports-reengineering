import { prisma } from "@/lib/prisma";
import { applyLeagueLogoOverride, fetchLeagueByIdentifier, fetchLeagues } from "@/lib/services/league.service";
import { fetchTeamByIdentifier, fetchTeams } from "@/lib/services/team.service";
import { fetchPlayerByIdentifier, fetchPlayers } from "@/lib/services/player.service";
import { fetchMatchByIdentifier } from "@/lib/services/match.service";
import { fetchDashboardData } from "@/lib/services/dashboard.service";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    league: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    team: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    player: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    match: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    standing: { findMany: jest.fn() },
    user: { findUnique: jest.fn(), findMany: jest.fn() },
    news: { count: jest.fn(), groupBy: jest.fn() },
    $transaction: jest.fn(),
  },
}));

describe("Modular Catalog & Dashboard Services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("overrides ATP/WTA logos immutably without mutating input", () => {
    const raw = { id: "1", name: "ATP Tour", logo: "https://old" };
    const overridden = applyLeagueLogoOverride(raw);
    expect(overridden.logo).toBe("/images/tennis/atp.svg");
    expect(raw.logo).toBe("https://old");
  });

  it("fetches leagues and validates empty league identifier", async () => {
    (prisma.league.findMany as jest.Mock).mockResolvedValue([
      { id: "l1", name: "WTA Tour", logo: null },
    ]);
    const listRes = await fetchLeagues({ sportType: "TENNIS" });
    expect(listRes.success).toBe(true);
    if (listRes.success) expect(listRes.data[0].logo).toBe("/images/tennis/wta.svg");

    const emptyRes = await fetchLeagueByIdentifier("   ");
    expect(emptyRes.success).toBe(false);
  });

  it("supports paginated teams & players queries via transaction", async () => {
    (prisma.$transaction as jest.Mock).mockResolvedValueOnce([[{ id: "t1", name: "Arsenal" }], 1]);
    const teamsRes = await fetchTeams({ search: "Ars", page: 1, pageSize: 10 });
    expect(teamsRes.success).toBe(true);
    if (teamsRes.success) expect(teamsRes.pagination.totalPages).toBe(1);

    (prisma.$transaction as jest.Mock).mockResolvedValueOnce([[{ id: "p1", name: "Saka" }], 1]);
    const playersRes = await fetchPlayers({ sportType: "FOOTBALL", page: 1, pageSize: 12 });
    expect(playersRes.success).toBe(true);

    (prisma.team.findFirst as jest.Mock).mockResolvedValue(null);
    expect((await fetchTeamByIdentifier("missing")).success).toBe(false);

    (prisma.player.findFirst as jest.Mock).mockResolvedValue(null);
    expect((await fetchPlayerByIdentifier("missing")).success).toBe(false);
  });

  it("skips standings query safely when match.seasonId is null", async () => {
    (prisma.match.findFirst as jest.Mock).mockResolvedValue({
      id: "m1",
      homeTeamId: "t1",
      awayTeamId: "t2",
      seasonId: null,
    });
    (prisma.match.findMany as jest.Mock).mockResolvedValue([]);

    const res = await fetchMatchByIdentifier("m1");
    expect(res.success).toBe(true);
    expect(prisma.standing.findMany).not.toHaveBeenCalled();
  });

  it("consolidates dashboard user query and projects admin user list without passwords", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      role: "ADMIN",
      tier: "PREMIUM",
      _count: { followedTeams: 2, followedPlayers: 3, favoriteMatches: 1 },
      fantasyTeams: [{ points: 40 }, { points: 25 }],
      favoriteMatches: [],
    });
    (prisma.player.count as jest.Mock).mockResolvedValue(100);
    (prisma.match.count as jest.Mock).mockResolvedValue(50);
    (prisma.league.count as jest.Mock).mockResolvedValue(10);
    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      { id: "u2", name: "A", email: "a@b.com", role: "USER", tier: "FREE" },
    ]);
    (prisma.news.count as jest.Mock).mockResolvedValue(4);

    const data = await fetchDashboardData("admin-1");
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
    expect(data.totalFantasyPoints).toBe(65);
    expect(data.pendingNewsCount).toBe(4);
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: { id: true, name: true, email: true, role: true, tier: true },
      })
    );
  });
});
