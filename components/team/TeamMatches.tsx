import React from "react"
import { Calendar } from "lucide-react"

export interface Match {
  id: string;
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  status: 'finished' | 'scheduled' | 'live';
  competition: string;
}

interface TeamMatchesProps {
  title: string;
  matches: Match[];
}

export function TeamMatches({ title, matches }: TeamMatchesProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          {title}
        </h3>
      </div>
      
      <div className="bg-zinc-900/50 rounded-xl border border-white/5 overflow-hidden divide-y divide-white/5">
        {matches.map(match => (
          <div key={match.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer">
            <div className="w-32 text-xs text-zinc-500 font-medium">
              <div>{match.date}</div>
              <div className="truncate">{match.competition}</div>
            </div>
            
            <div className="flex-1 flex items-center justify-between sm:justify-center gap-4">
              <div className="flex-1 text-right font-medium text-zinc-200">{match.homeTeam}</div>
              
              <div className="flex items-center justify-center min-w-[80px] h-8 px-3 rounded bg-black border border-white/10 font-mono font-bold text-white">
                {match.status === 'scheduled' ? (
                  <span className="text-zinc-500">- : -</span>
                ) : (
                  <span>{match.homeScore} : {match.awayScore}</span>
                )}
              </div>
              
              <div className="flex-1 text-left font-medium text-zinc-200">{match.awayTeam}</div>
            </div>
          </div>
        ))}
        {matches.length === 0 && (
          <div className="p-8 text-center text-zinc-500">Немає матчів</div>
        )}
      </div>
    </div>
  )
}
