import type { SubscriptionTier, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface DashboardRecentUser {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  tier: SubscriptionTier;
}

export interface DashboardManagerStats {
  approved: number;
  pending: number;
  rejected: number;
}

export async function fetchDashboardData(userId: string) {
  // Single consolidated user query + parallel global counts (eliminates duplicate findUnique)
  const [dbUser, globalPlayers, globalMatches, globalLeagues] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        tier: true,
        _count: {
          select: {
            followedTeams: true,
            followedPlayers: true,
            favoriteMatches: true,
          },
        },
        fantasyTeams: {
          orderBy: { createdAt: "desc" },
          include: {
            picks: {
              include: { player: { select: { image: true, name: true } } },
            },
          },
        },
        favoriteMatches: {
          take: 3,
          include: { match: { include: { homeTeam: true, awayTeam: true } } },
        },
      },
    }),
    prisma.player.count(),
    prisma.match.count(),
    prisma.league.count(),
  ]);

  const role: UserRole = dbUser?.role ?? "USER";
  const tier: SubscriptionTier = dbUser?.tier ?? "FREE";
  const totalFantasyPoints =
    dbUser?.fantasyTeams.reduce((sum, team) => sum + team.points, 0) ?? 0;

  let recentUsers: DashboardRecentUser[] = [];
  let pendingNewsCount = 0;

  if (role === "ADMIN") {
    const [users, pendingCount] = await Promise.all([
      prisma.user.findMany({
        take: 4,
        orderBy: { email: "asc" },
        // Explicit projection: never pull password hashes into memory
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          tier: true,
        },
      }),
      prisma.news.count({ where: { status: "PENDING" } }),
    ]);
    recentUsers = users;
    pendingNewsCount = pendingCount;
  }

  const managerStats: DashboardManagerStats = { approved: 0, pending: 0, rejected: 0 };
  if (role === "CONTENT_MANAGER") {
    const newsGroups = await prisma.news.groupBy({
      by: ["status"],
      where: { authorId: userId },
      _count: true,
    });
    for (const group of newsGroups) {
      if (group.status === "APPROVED") managerStats.approved = group._count;
      if (group.status === "PENDING") managerStats.pending = group._count;
      if (group.status === "REJECTED") managerStats.rejected = group._count;
    }
  }

  return {
    dbUser,
    role,
    tier,
    totalFantasyPoints,
    counts: {
      followedTeams: dbUser?._count.followedTeams ?? 0,
      followedPlayers: dbUser?._count.followedPlayers ?? 0,
      favoriteMatches: dbUser?._count.favoriteMatches ?? 0,
      globalPlayers,
      globalMatches,
      globalLeagues,
    },
    recentUsers,
    pendingNewsCount,
    managerStats,
  };
}
