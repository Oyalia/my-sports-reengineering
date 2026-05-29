import { getMatchSchedule, formatScheduleDate } from "@/lib/schedule";
import { ScheduleMatchRow, ScheduleLeagueHeader } from "@/components/schedule/ScheduleRow";
import { Calendar, Trophy } from "lucide-react";

interface ScheduleFeedProps {
  /** ISO date string YYYY-MM-DD, defaults to today */
  date?: string;
  sport?: string;
  status?: string;
}

/**
 * SERVER COMPONENT — fetches match schedule directly via Prisma,
 * renders the full list of league groups + match rows.
 * No client-side fetch, no useEffect.
 */
export default async function ScheduleFeed({ date, sport, status }: ScheduleFeedProps) {
  const targetDate = date ? new Date(date) : new Date();

  const schedule = await getMatchSchedule(targetDate, { sport, status });

  if (schedule.total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <Trophy className="h-12 w-12 text-white/10" />
        <p className="text-white/35 font-medium">Матчів на цю дату не знайдено</p>
        <p className="text-white/20 text-sm">Спробуй обрати інший день або змінити фільтр</p>
      </div>
    );
  }

  return (
    <div>
      {/* Date header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
        <Calendar className="h-4 w-4 text-[#ee2e24]" />
        <span className="text-sm font-semibold text-white/60 capitalize">
          {formatScheduleDate(targetDate)}
        </span>
        <span className="ml-auto text-xs text-white/25">{schedule.total} матч{schedule.total === 1 ? "" : schedule.total < 5 ? "і" : "ів"}</span>
      </div>

      {/* League groups */}
      {schedule.groups.map(group => (
        <div key={group.leagueId} className="border-b border-white/[0.06]">
          <ScheduleLeagueHeader
            name={group.leagueName}
            country={group.leagueCountry}
          />
          {group.matches.map(match => (
            <ScheduleMatchRow key={match.id} match={match} />
          ))}
        </div>
      ))}
    </div>
  );
}
