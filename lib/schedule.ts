import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { uk } from "date-fns/locale";

// Types returned from DB
export type ScheduleMatch = {
  id: string;
  startTime: Date;
  status: string;
  sportType: string;
  round: string | null;
  venue: string | null;
  homeScore: number | null;
  awayScore: number | null;
  minute: number | null;
  slug: string | null;
  homeTeam: { id: string; name: string; shortName: string | null; logo: string | null };
  awayTeam: { id: string; name: string; shortName: string | null; logo: string | null };
  league:   { id: string; name: string; country: string; countryCode: string | null };
  season:   { name: string } | null;
};

export type ScheduleGroup = {
  leagueId: string;
  leagueName: string;
  leagueCountry: string;
  leagueCountryCode: string | null;
  matches: ScheduleMatch[];
};

/**
 * Server-side fetch for match schedule on a given date.
 * Used by Server Components — runs on the server, no fetch needed.
 */
export async function getMatchSchedule(
  date: Date,
  opts?: { sport?: string; status?: string }
): Promise<{ date: string; total: number; groups: ScheduleGroup[] }> {
  const base = new Date(date);
  base.setHours(0, 0, 0, 0);
  const nextDay = new Date(base);
  nextDay.setDate(nextDay.getDate() + 1);

  const where: Record<string, unknown> = {
    startTime: { gte: base, lt: nextDay },
  };
  if (opts?.sport)  where.sportType = opts.sport;
  if (opts?.status) where.status    = opts.status;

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
  const map = new Map<string, ScheduleGroup>();
  for (const m of matches) {
    if (!map.has(m.leagueId)) {
      map.set(m.leagueId, {
        leagueId:          m.leagueId,
        leagueName:        m.league.name,
        leagueCountry:     m.league.country,
        leagueCountryCode: m.league.countryCode,
        matches: [],
      });
    }
    map.get(m.leagueId)!.matches.push(m as unknown as ScheduleMatch);
  }

  return {
    date:   base.toISOString().slice(0, 10),
    total:  matches.length,
    groups: Array.from(map.values()),
  };
}

/** Format startTime for display */
export function formatKickoff(d: Date): string {
  return format(new Date(d), "HH:mm");
}

export function formatScheduleDate(d: Date): string {
  return format(new Date(d), "EEEE, d MMMM yyyy", { locale: uk });
}
