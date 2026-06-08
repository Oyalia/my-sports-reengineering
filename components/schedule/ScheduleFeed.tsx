import { getMatchSchedule, formatScheduleDate } from "@/lib/schedule";
import { MatchResultCard, ScheduleLeagueHeader } from "@/components/schedule/ScheduleRow";
import { Calendar, Trophy } from "lucide-react";
import type { ScheduleMatch } from "@/lib/schedule";

interface ScheduleFeedProps {
  date?: string;
  sport?: string;
  status?: string;
  league?: string;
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

  if (schedule.total === 0) {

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
            <MatchResultCard key={match.id} match={match} />
          ))}
        </div>
      ))}
    </div>
  );
}
