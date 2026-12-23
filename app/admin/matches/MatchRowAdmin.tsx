"use client";

import { useState } from "react";
import { updateMatchScore, deleteMatch } from "@/actions/admin";
import { toast } from "sonner";

import type { MatchStatus, SportType } from "@prisma/client";

interface AdminMatchRowItem {
  id: string;
  startTime: Date | string;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  sportType: SportType;
  homeTeam: { name: string };
  awayTeam: { name: string };
  league: { name: string };
}

export function MatchRowAdmin({ match }: { match: AdminMatchRowItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [homeScore, setHomeScore] = useState(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.awayScore ?? 0);
  const [status, setStatus] = useState(match.status);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    const res = await updateMatchScore(match.id, homeScore, awayScore, status);
    if (res.success) {
      toast.success("Матч оновлено");
      setIsEditing(false);
    } else {
      toast.error(res.error || "Помилка");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm("Видалити цей матч? Всі події та статистика також можуть бути видалені!")) return;
    setLoading(true);
    const res = await deleteMatch(match.id);
    if (res.success) {
      toast.success("Матч видалено");
    } else {
      toast.error(res.error || "Помилка");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between transition-colors gap-4">
      <div className="flex items-center gap-4 flex-1">
        <div className="text-center w-24">
          <p className="text-[10px] text-white/50 font-bold uppercase">{new Date(match.startTime).toLocaleDateString()}</p>
          {isEditing ? (
            <select 
              value={status} onChange={e => setStatus(e.target.value as MatchStatus)}
              className="mt-1 text-xs bg-black/50 text-[#ee2e24] font-black border border-white/10 rounded px-1 py-0.5 outline-none"
            >
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="LIVE">LIVE</option>
              <option value="FINISHED">FINISHED</option>
            </select>
          ) : (
            <p className="text-xs text-[#ee2e24] font-black">{match.status}</p>
          )}
        </div>
        <div className="h-8 w-px bg-white/10 hidden sm:block" />
        <div className="flex-1">
          <div className="font-bold text-white flex items-center gap-3 flex-wrap">
            <span className="w-24 sm:w-32 text-right truncate">{match.homeTeam.name}</span>
            
            {isEditing ? (
              <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded">
                <input type="number" value={homeScore} onChange={e => setHomeScore(parseInt(e.target.value) || 0)} className="w-8 bg-transparent text-center text-lg font-black text-white outline-none" />
                <span>:</span>
                <input type="number" value={awayScore} onChange={e => setAwayScore(parseInt(e.target.value) || 0)} className="w-8 bg-transparent text-center text-lg font-black text-white outline-none" />
              </div>
            ) : (
              <span className="bg-black/50 px-3 py-1 rounded text-lg font-black text-white/90">
                {match.homeScore ?? "-"} : {match.awayScore ?? "-"}
              </span>
            )}

            <span className="w-24 sm:w-32 truncate">{match.awayTeam.name}</span>
          </div>
          <p className="text-[10px] text-white/40 uppercase mt-2 sm:mt-1 text-center sm:text-left">{match.league.name} • {match.sportType}</p>
        </div>
      </div>
      <div className="flex gap-2 justify-center sm:justify-end border-t border-white/5 sm:border-t-0 pt-3 sm:pt-0">
        {isEditing ? (
          <>
            <button onClick={handleSave} disabled={loading} className="px-3 py-1.5 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded font-bold text-xs transition-colors">
              Зберегти
            </button>
            <button onClick={() => setIsEditing(false)} disabled={loading} className="px-3 py-1.5 bg-white/5 text-white/70 hover:bg-white/10 rounded font-bold text-xs transition-colors">
              Скасувати
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)} className="px-3 py-1.5 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white rounded font-bold text-xs transition-colors">
              Редагувати
            </button>
            <button onClick={handleDelete} disabled={loading} className="px-3 py-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded font-bold text-xs transition-colors">
              Видалити
            </button>
          </>
        )}
      </div>
    </div>
  );
}
