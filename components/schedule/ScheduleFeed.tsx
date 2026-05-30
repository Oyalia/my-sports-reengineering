import { getMatchSchedule, formatScheduleDate } from "@/lib/schedule";
import { ScheduleMatchRow, ScheduleLeagueHeader } from "@/components/schedule/ScheduleRow";
import { Calendar, Trophy } from "lucide-react";
import { leaguesData } from "@/lib/mock-data";
import type { League } from "@/lib/mock-data";
import type { ScheduleMatch } from "@/lib/schedule";

interface ScheduleFeedProps {
  date?: string;
  sport?: string;
  status?: string;
  league?: string;
}

// Convert mock League to ScheduleGroup format for rendering
function MockFeed({
  targetDate,
  sport,
  status,
  league,
}: {
  targetDate: Date;
  sport?: string;
  status?: string;
  league?: string;
}) {
  let data: League[] = leaguesData;

  // Filter by league id
  if (league) data = data.filter(l => l.id === league);

  // Filter matches by status
  const filtered = data.map(lg => ({
    ...lg,
    matches: status && status !== "all"
      ? lg.matches.filter(m => {
          if (status === "LIVE") return m.status === "live" || m.status === "halftime";
          if (status === "FINISHED") return m.status === "finished";
          if (status === "SCHEDULED") return m.status === "scheduled";
          return true;
        })
      : lg.matches,
  })).filter(lg => lg.matches.length > 0);

  const total = filtered.reduce((s, l) => s + l.matches.length, 0);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <Trophy className="h-12 w-12 text-white/10" />
        <p className="text-white/35 font-medium">Матчів не знайдено</p>
        <p className="text-white/20 text-sm">Спробуй обрати інший день або змінити фільтр</p>
      </div>
    );
  }

  // Convert to ScheduleMatch shape
  const toScheduleMatch = (m: League["matches"][0], leagueId: string): ScheduleMatch => ({
    id: m.id,
    startTime: new Date(targetDate),
    status: m.status === "live" ? "LIVE" : m.status === "halftime" ? "HALFTIME" : m.status === "finished" ? "FINISHED" : "SCHEDULED",
    sportType: "FOOTBALL",
    round: null,
    venue: null,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    minute: m.minute ?? null,
    homeTeam: { id: m.homeTeam.id, name: m.homeTeam.name, shortName: m.homeTeam.shortName, logo: m.homeTeam.logo || null },
    awayTeam: { id: m.awayTeam.id, name: m.awayTeam.name, shortName: m.awayTeam.shortName, logo: m.awayTeam.logo || null },
    league:   { id: leagueId, name: "", country: "", countryCode: null },
    season: null,
  });

  return (
    <div>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
        <Calendar className="h-4 w-4 text-[#ee2e24]" />
        <span className="text-sm font-semibold text-white/60 capitalize">
          {formatScheduleDate(targetDate)}
        </span>
        <span className="ml-auto text-xs text-white/25">{total} матчів</span>
      </div>

      {filtered.map(lg => (
        <div key={lg.id} className="border-b border-white/[0.06]">
          <ScheduleLeagueHeader name={lg.name} country={`${lg.flag} ${lg.country}`} />
          {lg.matches.map(m => (
            <ScheduleMatchRow key={m.id} match={toScheduleMatch(m, lg.id)} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * SERVER COMPONENT — tries to fetch from Prisma first.
 * Falls back to mock data if DB has no matches for the date.
 */
export default async function ScheduleFeed({ date, sport, status, league }: ScheduleFeedProps) {
  const targetDate = date ? new Date(date) : new Date();

  let schedule;
  try {
    schedule = await getMatchSchedule(targetDate, { sport, status });
  } catch {
    schedule = { total: 0, groups: [], date: "" };
  }

  // If DB has no data — show mock feed (today only)
  if (schedule.total === 0) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const isToday  = !date || date === todayStr;
    if (isToday) {
      return <MockFeed targetDate={targetDate} sport={sport} status={status} league={league} />;
    }

    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <Trophy className="h-12 w-12 text-white/10" />
        <p className="text-white/35 font-medium">Матчів на цю дату не знайдено</p>
        <p className="text-white/20 text-sm">Спробуй обрати інший день або змінити фільтр</p>
      </div>
    );
  }

  // Filter by league if provided
  const groups = league
    ? schedule.groups.filter(g => g.leagueId === league)
    : schedule.groups;

  return (
    <div>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
        <Calendar className="h-4 w-4 text-[#ee2e24]" />
        <span className="text-sm font-semibold text-white/60 capitalize">
          {formatScheduleDate(targetDate)}
        </span>
        <span className="ml-auto text-xs text-white/25">
          {schedule.total} матч{schedule.total === 1 ? "" : schedule.total < 5 ? "і" : "ів"}
        </span>
      </div>

      {groups.map(group => (
        <div key={group.leagueId} className="border-b border-white/[0.06]">
          <ScheduleLeagueHeader name={group.leagueName} country={group.leagueCountry} />
          {group.matches.map(match => (
            <ScheduleMatchRow key={match.id} match={match} />
          ))}
        </div>
      ))}
    </div>
  );
}
