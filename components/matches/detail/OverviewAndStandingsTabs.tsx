"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { FormBadge, TimelineEventIcon } from "./MatchPrimitives";
import type { MatchDetailData } from "./types";

export function OverviewTab({ match }: { match: MatchDetailData }) {
  const sortedEvents = [...match.events].sort((a, b) => (b.minute ?? 0) - (a.minute ?? 0));

  return (
    <div className="space-y-6">
      {match.status === "FINISHED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 text-center">
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">
            Кінцевий результат
          </p>
          <div className="flex justify-center gap-6 items-center text-xl font-black text-white">
            <span>{match.homeTeam.name}</span>
            <span className="text-3xl text-[#ee2e24]">
              {match.homeScore} - {match.awayScore}
            </span>
            <span>{match.awayTeam.name}</span>
          </div>
        </div>
      )}

      {match.status !== "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest">
              Хронологія подій
            </h3>
          </div>
          {sortedEvents.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Подій ще немає</p>
          ) : (
            <div className="p-0">
              {sortedEvents.map((ev) => {
                const isAway = ev.team === "AWAY";
                return (
                  <div
                    key={ev.id}
                    className="flex items-center gap-4 py-3 px-5 hover:bg-white/[0.02] transition-colors border-b border-white/[0.02] last:border-0"
                  >
                    {!isAway ? (
                      <>
                        <div className="w-6 shrink-0 text-sm font-bold text-white/70">
                          {ev.minute}&apos;
                        </div>
                        <div className="shrink-0 flex items-center justify-center">
                          <TimelineEventIcon type={ev.type} />
                        </div>
                        <div className="flex-1 flex flex-wrap items-center gap-x-2 text-sm">
                          {ev.type === "SUBSTITUTION" ? (
                            <>
                              <span className="font-bold text-white">
                                {ev.player2Name || ev.playerName}
                              </span>
                              {ev.player2Name && (
                                <span className="text-white/60">{ev.playerName}</span>
                              )}
                            </>
                          ) : (
                            <>
                              <span className="font-bold text-white">{ev.playerName}</span>
                              {ev.player2Name && (
                                <span className="text-white/40">({ev.player2Name})</span>
                              )}
                            </>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex-1 flex flex-wrap items-center justify-end gap-x-2 text-sm text-right">
                          {ev.type === "SUBSTITUTION" ? (
                            <>
                              {ev.player2Name && (
                                <span className="text-white/60">{ev.playerName}</span>
                              )}
                              <span className="font-bold text-white">
                                {ev.player2Name || ev.playerName}
                              </span>
                            </>
                          ) : (
                            <>
                              {ev.player2Name && (
                                <span className="text-white/40">({ev.player2Name})</span>
                              )}
                              <span className="font-bold text-white">{ev.playerName}</span>
                            </>
                          )}
                        </div>
                        <div className="shrink-0 flex items-center justify-center">
                          <TimelineEventIcon type={ev.type} />
                        </div>
                        <div className="w-6 shrink-0 text-right text-sm font-bold text-white/70">
                          {ev.minute}&apos;
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {match.status === "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-10 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10">
            <span className="text-2xl">⏳</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Матч ще не розпочався</h3>
          <p className="text-white/40 text-sm max-w-sm">
            Слідкуйте за оновленнями. Хронологія подій та статистика з&apos;являться після початку гри.
          </p>
        </div>
      )}

      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">
          Інформація про матч
        </h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {match.venue && (
            <div>
              <p className="text-white/40 text-xs mb-0.5">Стадіон</p>
              <p className="text-white font-medium">{match.venue}</p>
            </div>
          )}
          {match.referee && (
            <div>
              <p className="text-white/40 text-xs mb-0.5">Арбітр</p>
              <p className="text-white font-medium">{match.referee}</p>
            </div>
          )}
          {match.attendance && (
            <div>
              <p className="text-white/40 text-xs mb-0.5">Глядачів</p>
              <p className="text-white font-medium">{match.attendance.toLocaleString("uk-UA")}</p>
            </div>
          )}
          {match.round && (
            <div>
              <p className="text-white/40 text-xs mb-0.5">Тур</p>
              <p className="text-white font-medium">{match.round}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TableTab({ match }: { match: MatchDetailData }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
      <div className="px-5 py-3 border-b border-white/5">
        <h3 className="text-sm font-bold text-white">
          {match.league.name} | {match.season?.name}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-white/30 uppercase tracking-wider border-b border-white/5">
              <th className="px-3 py-2 text-left w-8">#</th>
              <th className="px-3 py-2 text-left">Команда</th>
              <th className="px-2 py-2 text-center">І</th>
              <th className="px-2 py-2 text-center">В</th>
              <th className="px-2 py-2 text-center">Н</th>
              <th className="px-2 py-2 text-center">П</th>
              <th className="px-2 py-2 text-center">ГР</th>
              <th className="px-3 py-2 text-center font-bold text-white/60">О</th>
              <th className="px-3 py-2 text-left hidden sm:table-cell">Форма</th>
            </tr>
          </thead>
          <tbody>
            {match.standings.map((row) => {
              const isHighlighted =
                row.team.name === match.homeTeam.name || row.team.name === match.awayTeam.name;
              return (
                <tr
                  key={row.id}
                  className={cn(
                    "border-b border-white/[0.04] transition-colors",
                    isHighlighted ? "bg-[#ee2e24]/[0.07]" : "hover:bg-white/[0.02]"
                  )}
                >
                  <td className="px-3 py-2.5 text-white/40 font-bold text-xs">{row.position}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn("font-semibold", isHighlighted ? "text-white" : "text-white/80")}>
                      {row.team.shortName || row.team.name}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.played}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.won}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.drawn}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.lost}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">
                    {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                  </td>
                  <td className="px-3 py-2.5 text-center font-black text-white">{row.points}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">
                    <div className="flex gap-0.5">
                      {(row.form || "").split("").map((c, j) => (
                        <FormBadge key={j} char={c} />
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function H2HTab({ match }: { match: MatchDetailData }) {
  const homeWins = match.h2h.filter((m) =>
    m.homeTeamId === match.homeTeam.id
      ? (m.homeScore ?? 0) > (m.awayScore ?? 0)
      : (m.awayScore ?? 0) > (m.homeScore ?? 0)
  ).length;
  const awayWins = match.h2h.filter((m) =>
    m.homeTeamId === match.awayTeam.id
      ? (m.homeScore ?? 0) > (m.awayScore ?? 0)
      : (m.awayScore ?? 0) > (m.homeScore ?? 0)
  ).length;
  const draws = match.h2h.length - homeWins - awayWins;

  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
      <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-6 text-center">
        Особисті зустрічі H2H
      </h3>

      <div className="flex items-center justify-between mb-8 max-w-sm mx-auto">
        <div className="text-center flex-1">
          <p className="text-4xl font-black text-[#ee2e24]">{homeWins}</p>
          <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">
            {match.homeTeam.shortName || match.homeTeam.name}
          </p>
        </div>
        <div className="text-center w-16">
          <p className="text-2xl font-black text-white/30">{draws}</p>
          <p className="text-[10px] uppercase font-bold text-white/20 mt-1">Нічиї</p>
        </div>
        <div className="text-center flex-1">
          <p className="text-4xl font-black text-blue-500">{awayWins}</p>
          <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">
            {match.awayTeam.shortName || match.awayTeam.name}
          </p>
        </div>
      </div>

      <div className="space-y-0">
        {match.h2h.map((m) => {
          const homeWon = (m.homeScore ?? 0) > (m.awayScore ?? 0);
          const awayWon = (m.awayScore ?? 0) > (m.homeScore ?? 0);
          return (
            <Link
              key={m.id}
              href={`/matches/${m.slug || m.id}`}
              className="group flex items-center gap-3 py-3 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] -mx-5 px-5 transition-colors no-underline"
            >
              <span className="text-white/30 text-xs w-16 shrink-0 tabular-nums">
                {new Date(m.startTime).toLocaleDateString("uk-UA", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                })}
              </span>
              <div className="flex-1 flex items-center justify-end gap-2">
                <span
                  className={cn(
                    "truncate text-sm font-semibold transition-colors",
                    homeWon ? "text-white" : "text-white/60 group-hover:text-white/80"
                  )}
                >
                  {m.homeTeam.name}
                </span>
              </div>
              <div className="px-2 py-0.5 rounded bg-white/5 border border-white/10 shrink-0 min-w-[48px] text-center">
                <span className="font-black text-white tabular-nums text-sm">
                  {m.homeScore} - {m.awayScore}
                </span>
              </div>
              <div className="flex-1 flex items-center justify-start gap-2">
                <span
                  className={cn(
                    "truncate text-sm font-semibold transition-colors",
                    awayWon ? "text-white" : "text-white/60 group-hover:text-white/80"
                  )}
                >
                  {m.awayTeam.name}
                </span>
              </div>
            </Link>
          );
        })}
        {match.h2h.length === 0 && (
          <p className="text-center text-white/30 text-sm py-8">Немає історії зустрічей</p>
        )}
      </div>
    </div>
  );
}
