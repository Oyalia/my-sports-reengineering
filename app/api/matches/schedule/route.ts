import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");        // YYYY-MM-DD
  const sport     = searchParams.get("sport");       // e.g. FOOTBALL
  const status    = searchParams.get("status");      // SCHEDULED | LIVE | FINISHED

  // Default: today
  const base = dateParam ? new Date(dateParam) : new Date();
  base.setHours(0, 0, 0, 0);
  const nextDay = new Date(base);
  nextDay.setDate(nextDay.getDate() + 1);

  try {
    const where: Record<string, unknown> = {
      startTime: { gte: base, lt: nextDay },
    };
    if (sport)  where.sportType = sport;
    if (status) where.status    = status;

    const matches = await prisma.match.findMany({
      where,
      include: {
        homeTeam: { select: { id: true, name: true, shortName: true, logo: true } },
        awayTeam: { select: { id: true, name: true, shortName: true, logo: true } },
        league:   { select: { id: true, name: true, country: true, countryCode: true } },
        season:   { select: { name: true } },
      },
      orderBy: [{ startTime: "asc" }],
    });

    // Group by league
    const grouped: Record<string, { league: (typeof matches)[0]["league"]; matches: typeof matches }> = {};
    for (const m of matches) {
      if (!grouped[m.leagueId]) {
        grouped[m.leagueId] = { league: m.league, matches: [] };
      }
      grouped[m.leagueId].matches.push(m);
    }

    return NextResponse.json({
      date: base.toISOString().slice(0, 10),
      total: matches.length,
      groups: Object.values(grouped),
    });
  } catch (err) {
    console.error("[API /matches/schedule]", err);
    return NextResponse.json({ error: "Failed to fetch schedule" }, { status: 500 });
  }
}
