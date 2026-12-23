import React from "react"
import { SportImage } from "@/components/catalog/SportImage"

export interface Player {
  id: string;
  number: number;
  name: string;
  position: 'goalkeeper' | 'defender' | 'midfielder' | 'forward';
  avatarUrl?: string;
  country?: string;
}

interface TeamSquadProps {
  players: Player[];
}

export function TeamSquad({ players }: TeamSquadProps) {
  const grouped = {
    goalkeepers: players.filter(p => p.position === 'goalkeeper'),
    defenders: players.filter(p => p.position === 'defender'),
    midfielders: players.filter(p => p.position === 'midfielder'),
    forwards: players.filter(p => p.position === 'forward')
  };

  const renderGroup = (title: string, list: Player[]) => {
    if (list.length === 0) return null;
    return (
      <div className="mb-8">
        <h3 className="text-lg font-bold text-white mb-4 px-2 border-l-4 border-primary">{title}</h3>
        <div className="bg-zinc-900/50 rounded-xl border border-white/5 overflow-hidden">
          <div className="grid grid-cols-[60px_1fr] p-3 border-b border-white/5 text-xs text-zinc-500 uppercase tracking-wider font-semibold">
            <div className="text-center">#</div>
            <div>Гравець</div>
          </div>
          <div className="divide-y divide-white/5">
            {list.map(player => (
              <div key={player.id} className="grid grid-cols-[60px_1fr] p-3 items-center hover:bg-white/5 transition-colors cursor-pointer group">
                <div className="text-center font-mono text-zinc-400 group-hover:text-white transition-colors">
                  {player.number}
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden border border-white/10">
                    {player.avatarUrl ? (
                      <SportImage src={player.avatarUrl} alt={player.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-zinc-500">{player.name.charAt(0)}</span>
                    )}
                  </div>
                  <span className="font-medium text-zinc-200 group-hover:text-white">{player.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {renderGroup("Воротарі", grouped.goalkeepers)}
      {renderGroup("Захисники", grouped.defenders)}
      {renderGroup("Півзахисники", grouped.midfielders)}
      {renderGroup("Нападники", grouped.forwards)}
    </div>
  )
}
