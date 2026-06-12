"use client";

import { useDreamTeamStore, FormationType } from "@/store/useDreamTeamStore";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PlayerAvatar } from "../catalog/PlayerAvatar";

// Helpers to define row sizes based on formation
const FORMATION_MAP: Partial<Record<FormationType, { def: number; mid: number; fwd: number }>> = {
  "4-4-2": { def: 4, mid: 4, fwd: 2 },
  "4-3-3": { def: 4, mid: 3, fwd: 3 },
  "3-5-2": { def: 3, mid: 5, fwd: 2 },
  "3-4-3": { def: 3, mid: 4, fwd: 3 },
  "4-2-3-1": { def: 4, mid: 5, fwd: 1 }, // simplified visual 4-5-1
  "5-3-2": { def: 5, mid: 3, fwd: 2 },
};

export function DreamTeamPitch({ onSlotClick }: { 
  onSlotClick: (index: number, position: string, type: "starting" | "bench") => void 
}) {
  const { startingXI, bench, removePlayer, setCaptain, setViceCaptain, captainId, viceCaptainId, formation, sport } = useDreamTeamStore();

  const layout = FORMATION_MAP[formation] || { def: 4, mid: 4, fwd: 2 };

  const renderSlot = (index: number, positionName: "GOALKEEPER" | "DEFENDER" | "MIDFIELDER" | "FORWARD" | "ANY" | string, label: string, isBench = false) => {
    const player = isBench ? bench[index] : startingXI[index];

    return (
      <button 
        key={isBench ? `bench-${index}` : `start-${index}`} 
        type="button"
        className="relative flex flex-col items-center justify-center cursor-pointer group outline-none focus:ring-2 focus:ring-purple-500 rounded-xl p-2"
        onClick={() => {
          if (!player) onSlotClick(index, positionName, isBench ? "bench" : "starting");
        }}
      >
        {player ? (
          <div className="relative flex flex-col items-center transition-transform hover:scale-105">
            {/* Player Card Mini */}
            <div className="relative">
              <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-white/20 bg-black/40 overflow-hidden shadow-xl backdrop-blur-sm">
                <PlayerAvatar src={player.image} alt={player.name} seed={player.id} className="w-full h-full object-cover" iconClassName="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              
              {/* Rating Badge */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[9px] sm:text-[10px] font-black text-white border border-white/20 shadow-sm z-10">
                {player.rating}
              </div>
            </div>

            {/* Captain / Vice Captain Indicators */}
            {(captainId === player.id || viceCaptainId === player.id) && (
              <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center text-[10px] font-black text-black border border-black shadow-lg z-10">
                {captainId === player.id ? "C" : "V"}
              </div>
            )}

            {/* Name Plate */}
            <div className="mt-1 px-1 sm:px-2 py-0.5 rounded-md bg-black/80 border border-white/10 text-center min-w-[60px] sm:min-w-[70px]">
              <div className="text-[9px] sm:text-xs font-bold text-white truncate max-w-[60px] sm:max-w-[80px]">{player.name}</div>
              <div className="text-[8px] sm:text-[9px] text-white/50">{player.price >= 1000 ? `${(player.price/1000).toFixed(1)}M` : `${player.price}K`}</div>
            </div>

            {/* Action Buttons (Hover) */}
            <div className="absolute -top-3 -right-6 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
              <button
                onClick={(e) => { e.stopPropagation(); removePlayer(player.id); }}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#ee2e24] text-white flex items-center justify-center hover:bg-red-600 shadow-md"
                title="Видалити"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
              
              {!isBench && captainId !== player.id && (
                <button
                  onClick={(e) => { e.stopPropagation(); setCaptain(player.id); }}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-yellow-500 text-black font-black text-[9px] sm:text-[10px] flex items-center justify-center hover:bg-yellow-400 shadow-md"
                  title="Зробити капітаном"
                >
                  C
                </button>
              )}
              
              {!isBench && viceCaptainId !== player.id && captainId !== player.id && (
                <button
                  onClick={(e) => { e.stopPropagation(); setViceCaptain(player.id); }}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/80 text-black font-black text-[9px] sm:text-[10px] flex items-center justify-center hover:bg-white shadow-md"
                  title="Зробити віце-капітаном"
                >
                  V
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 transition-transform hover:scale-105 hover:-translate-y-1">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed bg-white/5 flex items-center justify-center group-hover:border-purple-400 group-hover:bg-purple-500/10 transition-colors ${sport === "HOCKEY" ? "border-slate-800/30" : "border-white/30"}`}>
              <Plus className={`w-5 h-5 group-hover:text-purple-400 ${sport === "HOCKEY" ? "text-slate-800/40" : "text-white/30"}`} />
            </div>
            <div className="px-2 py-0.5 rounded bg-black/40 text-[9px] sm:text-[10px] font-bold text-white/50 uppercase tracking-widest border border-white/5">
              {label}
            </div>
          </div>
        )}
      </button>
    );
  };

  // Helper to slice slots for rows
  // Slot 0 is Goalkeeper
  // Slots 1 to layout.def are Defenders
  // Next layout.mid are Midfielders
  // Last layout.fwd are Forwards
  
  const generateRow = (startIndex: number, count: number, position: string, label: string) => {
    return Array.from({ length: count }).map((_, i) => renderSlot(startIndex + i, position as any, label));
  };

  const renderPitchBackground = () => {
    if (sport === "BASKETBALL") {
      return (
        <>
          <div className="absolute inset-0 bg-[#cd853f]" />
          <div className="absolute inset-4 border-2 border-white/40 pointer-events-none" />
          <div className="absolute top-1/2 left-4 right-4 h-0 border-t-2 border-white/40 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-24 sm:h-24 border-2 border-white/40 rounded-full pointer-events-none" />
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[30%] h-[15%] border-2 border-white/40 border-t-0 pointer-events-none" />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[30%] h-[15%] border-2 border-white/40 border-b-0 pointer-events-none" />
          <div className="absolute top-4 left-[20%] right-[20%] h-[25%] border-2 border-white/40 border-t-0 rounded-b-full pointer-events-none" />
          <div className="absolute bottom-4 left-[20%] right-[20%] h-[25%] border-2 border-white/40 border-b-0 rounded-t-full pointer-events-none" />
        </>
      );
    }
    
    if (sport === "HOCKEY") {
      return (
        <>
          <div className="absolute inset-0 bg-[#e0f7fa] opacity-90" />
          <div className="absolute inset-4 border-2 border-red-500/50 rounded-[40px] pointer-events-none" />
          <div className="absolute top-1/2 left-4 right-4 h-0 border-t-2 border-red-500/50 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-28 sm:h-28 border-2 border-blue-500/50 rounded-full pointer-events-none" />
          {/* Blue Lines */}
          <div className="absolute top-[35%] left-4 right-4 h-0 border-t-4 border-blue-500/50 pointer-events-none" />
          <div className="absolute bottom-[35%] left-4 right-4 h-0 border-t-4 border-blue-500/50 pointer-events-none" />
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[15%] h-[5%] border-2 border-red-500/50 border-t-0 rounded-b-full pointer-events-none" />
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[15%] h-[5%] border-2 border-red-500/50 border-b-0 rounded-t-full pointer-events-none" />
        </>
      );
    }

    return (
      <>
        <div 
          className="absolute inset-0 bg-[#2d6a4f]"
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 10%, rgba(0,0,0,0.05) 10%, rgba(0,0,0,0.05) 20%)`,
            backgroundSize: "100% 20%",
          }}
        />
        <div className="absolute inset-4 border-2 border-white/30 rounded-lg pointer-events-none" />
        <div className="absolute top-1/2 left-4 right-4 h-0 border-t-2 border-white/30 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full border-2 border-white/30 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/30 pointer-events-none" />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/2 sm:w-[40%] h-[15%] border-2 border-white/30 border-t-0 pointer-events-none" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-1/2 sm:w-[40%] h-[15%] border-2 border-white/30 border-b-0 pointer-events-none" />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/4 sm:w-[20%] h-[6%] border-2 border-white/30 border-t-0 pointer-events-none" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-1/4 sm:w-[20%] h-[6%] border-2 border-white/30 border-b-0 pointer-events-none" />
        <div className="absolute top-[19%] left-1/2 -translate-x-1/2 w-16 h-8 sm:w-20 sm:h-10 border-2 border-white/30 border-t-0 rounded-b-full pointer-events-none" />
        <div className="absolute bottom-[19%] left-1/2 -translate-x-1/2 w-16 h-8 sm:w-20 sm:h-10 border-2 border-white/30 border-b-0 rounded-t-full pointer-events-none" />
      </>
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      {/* Pitch */}
      <div className="relative w-full aspect-[3/4] sm:aspect-[4/5] md:aspect-auto md:h-[600px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 select-none">
        {renderPitchBackground()}
        
        {/* Players Layout */}
        <div className="absolute inset-0 py-6 px-4 flex flex-col justify-between z-10">
          {sport === "FOOTBALL" && (
            <>
              <div className="flex justify-center gap-2 sm:gap-8 w-full h-[20%]">
                {generateRow(1 + layout.def + layout.mid, layout.fwd, "FORWARD", "НАП")}
              </div>
              <div className="flex justify-center gap-2 sm:gap-6 w-full h-[20%]">
                {generateRow(1 + layout.def, layout.mid, "MIDFIELDER", "ПІВ")}
              </div>
              <div className="flex justify-center gap-2 sm:gap-6 w-full h-[20%]">
                {generateRow(1, layout.def, "DEFENDER", "ЗАХ")}
              </div>
              <div className="flex justify-center w-full h-[20%]">
                {renderSlot(0, "GOALKEEPER", "ВАР")}
              </div>
            </>
          )}

          {sport === "BASKETBALL" && (
            <>
              {formation === "BASKETBALL_SMALL" ? (
                <>
                  <div className="flex justify-center gap-4 sm:gap-10 w-full mt-4 h-[25%]">
                    {renderSlot(0, "POINT_GUARD", "PG")}
                    {renderSlot(1, "SHOOTING_GUARD", "SG1")}
                    {renderSlot(2, "SHOOTING_GUARD", "SG2")}
                  </div>
                  <div className="flex justify-center gap-8 sm:gap-16 w-full h-[25%]">
                    {renderSlot(3, "SMALL_FORWARD", "SF")}
                    {renderSlot(4, "POWER_FORWARD", "PF")}
                  </div>
                </>
              ) : formation === "BASKETBALL_BIG" ? (
                <>
                  <div className="flex justify-center gap-4 sm:gap-10 w-full mt-4 h-[25%]">
                    {renderSlot(0, "POINT_GUARD", "PG")}
                  </div>
                  <div className="flex justify-center gap-8 sm:gap-16 w-full h-[25%]">
                    {renderSlot(1, "SHOOTING_GUARD", "SG")}
                    {renderSlot(2, "SMALL_FORWARD", "SF")}
                  </div>
                  <div className="flex justify-center gap-8 w-full mb-8 h-[25%]">
                    {renderSlot(3, "POWER_FORWARD", "PF")}
                    {renderSlot(4, "CENTER", "C")}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-center gap-4 sm:gap-10 w-full mt-4 h-[25%]">
                    {renderSlot(0, "POINT_GUARD", "PG")}
                    {renderSlot(1, "SHOOTING_GUARD", "SG")}
                  </div>
                  <div className="flex justify-center gap-8 sm:gap-16 w-full h-[25%]">
                    {renderSlot(2, "SMALL_FORWARD", "SF")}
                    {renderSlot(3, "POWER_FORWARD", "PF")}
                  </div>
                  <div className="flex justify-center w-full mb-8 h-[25%]">
                    {renderSlot(4, "CENTER", "C")}
                  </div>
                </>
              )}
            </>
          )}

          {sport === "HOCKEY" && (
            <>
              {formation === "HOCKEY_OFFENSIVE" ? (
                <>
                  <div className="flex justify-center gap-2 sm:gap-8 w-full h-[30%] mt-8">
                    {generateRow(2, 4, "FORWARD", "НАП")}
                  </div>
                  <div className="flex justify-center gap-8 sm:gap-16 w-full h-[30%]">
                    {generateRow(1, 1, "DEFENDER", "ЗАХ")}
                  </div>
                  <div className="flex justify-center w-full h-[30%] mb-4">
                    {renderSlot(0, "GOALKEEPER", "ВАР")}
                  </div>
                </>
              ) : formation === "HOCKEY_DEFENSIVE" ? (
                <>
                  <div className="flex justify-center gap-2 sm:gap-8 w-full h-[30%] mt-8">
                    {generateRow(3, 2, "FORWARD", "НАП")}
                  </div>
                  <div className="flex justify-center gap-4 sm:gap-8 w-full h-[30%]">
                    {generateRow(1, 3, "DEFENDER", "ЗАХ")}
                  </div>
                  <div className="flex justify-center w-full h-[30%] mb-4">
                    {renderSlot(0, "GOALKEEPER", "ВАР")}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-center gap-2 sm:gap-8 w-full h-[30%] mt-8">
                    {generateRow(3, 3, "FORWARD", "НАП")}
                  </div>
                  <div className="flex justify-center gap-8 sm:gap-16 w-full h-[30%]">
                    {generateRow(1, 2, "DEFENDER", "ЗАХ")}
                  </div>
                  <div className="flex justify-center w-full h-[30%] mb-4">
                    {renderSlot(0, "GOALKEEPER", "ВАР")}
                  </div>
                </>
              )}
            </>
          )}

          {sport === "TENNIS" && (
            <>
              {formation === "TENNIS_SINGLES" ? (
                <>
                  <div className="flex justify-center w-full h-[50%] mt-20">
                    {renderSlot(0, "ANY", "ГРАВЕЦЬ 1")}
                  </div>
                  <div className="flex justify-center w-full h-[50%] mb-20 items-end">
                    {renderSlot(1, "ANY", "ГРАВЕЦЬ 2")}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-center gap-16 sm:gap-32 w-full h-[50%] mt-16">
                    {renderSlot(0, "ANY", "ГРАВЕЦЬ 1")}
                    {renderSlot(1, "ANY", "ГРАВЕЦЬ 2")}
                  </div>
                  <div className="flex justify-center gap-16 sm:gap-32 w-full h-[50%] mb-16 items-end">
                    {renderSlot(2, "ANY", "ГРАВЕЦЬ 3")}
                    {renderSlot(3, "ANY", "ГРАВЕЦЬ 4")}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bench */}
      <div className="w-full bg-[#00141e] border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <div className="text-xs font-bold text-white/50 uppercase tracking-widest text-center">Лава запасних</div>
        <div className="flex justify-center gap-2 sm:gap-6">
          {sport === "FOOTBALL" && (
            <>
              {renderSlot(0, "GOALKEEPER", "ВАР", true)}
              {renderSlot(1, "DEFENDER", "ЗАХ", true)}
              {renderSlot(2, "MIDFIELDER", "ПІВ", true)}
              {renderSlot(3, "FORWARD", "НАП", true)}
            </>
          )}
          {sport === "BASKETBALL" && (
            <>
              {renderSlot(0, "POINT_GUARD", "PG", true)}
              {renderSlot(1, "SMALL_FORWARD", "SF", true)}
              {renderSlot(2, "CENTER", "C", true)}
            </>
          )}
          {sport === "HOCKEY" && (
            <>
              {renderSlot(0, "DEFENDER", "ЗАХ", true)}
              {renderSlot(1, "FORWARD", "НАП", true)}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
