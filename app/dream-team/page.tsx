"use client";

import { useState } from "react";
import {
  useDreamTeamStore,
  type FormationType,
  type SportType as DreamTeamSport,
} from "@/store/useDreamTeamStore";
import Link from "next/link";
import { List, Save, RefreshCcw } from "lucide-react";
import { DreamTeamPitch } from "@/components/fantasy/DreamTeamPitch";
import { saveFantasyTeam } from "@/actions/fantasy";
import { PlayerSelectorSidebar } from "@/components/fantasy/PlayerSelectorSidebar";
import { toast } from "sonner";

export default function DreamTeamPage() {
  const { 
    teamName, 
    setTeamName, 
    budget, 
    getRemainingBudget, 
    startingXI,
    bench, 
    formation, 
    setFormation,
    clearTeam,
    setBudget,
    sport,
    setSport
  } = useDreamTeamStore();

  const [activeSlot, setActiveSlot] = useState<{ index: number, position: string, type: "starting" | "bench" } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const remaining = getRemainingBudget();
  const spent = budget - remaining;
  const playersCount = [...startingXI, ...bench].filter(Boolean).length;
  const targetCount = sport === "BASKETBALL" ? 8 : sport === "HOCKEY" ? 8 : sport === "TENNIS" ? (formation === "TENNIS_DOUBLES" ? 4 : 2) : 15;
  const isComplete = playersCount === targetCount;

  const handleSave = async () => {
    if (!isComplete) {
      toast.error("Склад не повний!", { description: `Додайте ${targetCount} гравців до команди.` });
      return;
    }

    setIsSaving(true);
    
    const startingPlayers = startingXI
      .map((p, index) => {
        if (!p) return null;
        return {
          playerId: p.id,
          positionIndex: index,
          isCaptain: useDreamTeamStore.getState().captainId === p.id,
          isViceCaptain: useDreamTeamStore.getState().viceCaptainId === p.id,
          isBench: false,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);

    const benchPlayers = bench
      .map((p, index) => {
        if (!p) return null;
        const startIndex = sport === "BASKETBALL" ? 5 : sport === "HOCKEY" ? 6 : sport === "TENNIS" ? 4 : 11;
        return {
          playerId: p.id,
          positionIndex: startIndex + index,
          isCaptain: false,
          isViceCaptain: false,
          isBench: true,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);

    const players = [...startingPlayers, ...benchPlayers];

    const res = await saveFantasyTeam({
      name: teamName,
      formation,
      budget: remaining,
      players,
    });

    setIsSaving(false);

    if (res.success) {
      toast.success("Команда збережена!", { description: "Ваша Dream Team успішно збережена в базі." });
    } else {
      toast.error("Помилка", { description: res.error });
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-57px)] relative">
      
      {/* Main Pitch Area */}
      <div className="flex-1 flex flex-col items-center bg-[#001018] relative">
        
        {/* Top Header Bar */}
        <div className="w-full px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/5 border-b border-white/10 z-10 backdrop-blur-md sticky top-0">
          <div className="flex flex-col w-full sm:w-auto">
            <input 
              type="text" 
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="bg-transparent border-none outline-none text-2xl font-black text-white p-0 focus:ring-0 w-full"
              placeholder="Назва команди..."
            />
            <div className="flex items-center gap-3 text-xs text-white/50 font-bold uppercase tracking-widest mt-1">
              <span className="ml-2">Вид спорту:</span>
              <select 
                value={sport}
                onChange={(e) => setSport(e.target.value as DreamTeamSport)}
                className="bg-black/50 border border-white/10 rounded px-2 py-1 outline-none focus:border-purple-500"
              >
                <option value="FOOTBALL">Футбол</option>
                <option value="BASKETBALL">Баскетбол</option>
                <option value="HOCKEY">Хокей</option>
                <option value="TENNIS">Теніс</option>
              </select>
              <span className="ml-2">Схема:</span>
              <select 
                value={formation}
                onChange={(e) => setFormation(e.target.value as FormationType)}
                className="bg-black/50 border border-white/10 rounded px-2 py-1 outline-none focus:border-purple-500"
              >
                {sport === "FOOTBALL" && (
                  <>
                    <option value="4-4-2">4-4-2</option>
                    <option value="4-3-3">4-3-3</option>
                    <option value="3-5-2">3-5-2</option>
                    <option value="3-4-3">3-4-3</option>
                    <option value="4-2-3-1">4-2-3-1</option>
                    <option value="5-3-2">5-3-2</option>
                  </>
                )}
                {sport === "BASKETBALL" && (
                  <>
                    <option value="BASKETBALL_STANDARD">5 на 5 (Стандарт)</option>
                    <option value="BASKETBALL_SMALL">Смол-бол</option>
                    <option value="BASKETBALL_BIG">Два центрових</option>
                  </>
                )}
                {sport === "HOCKEY" && (
                  <>
                    <option value="HOCKEY_STANDARD">3-2-1 (Стандарт)</option>
                    <option value="HOCKEY_OFFENSIVE">4-1-1 (Атака)</option>
                    <option value="HOCKEY_DEFENSIVE">2-3-1 (Захист)</option>
                  </>
                )}
                {sport === "TENNIS" && (
                  <>
                    <option value="TENNIS_SINGLES">1 на 1 (Одиночний)</option>
                    <option value="TENNIS_DOUBLES">2 на 2 (Парний)</option>
                  </>
                )}
              </select>
              <span className="ml-2">Бюджет:</span>
              <select 
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="bg-black/50 border border-white/10 rounded px-2 py-1 outline-none focus:border-purple-500"
              >
                <option value={100000}>100M</option>
                <option value={200000}>200M</option>
                <option value={300000}>300M</option>
                <option value={400000}>400M</option>
                <option value={500000}>500M</option>
                <option value={9999999}>Необмежено</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {/* Budget Display */}
            <div className="flex flex-col shrink-0">
              <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest mb-1">Бюджет</span>
              <div className="flex items-end gap-2">
                <span className="text-xl font-black text-green-400">
                  {remaining >= 9000000 ? "∞" : remaining >= 1000 ? `${(remaining/1000).toFixed(1)}M` : `${remaining}K`}
                </span>
                <span className="text-xs text-white/30 mb-1 font-bold">
                  / {budget >= 9000000 ? "∞" : `${(budget/1000).toFixed(0)}M`}
                </span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-1">
                <div 
                  className={`h-full rounded-full transition-all ${remaining < 0 ? 'bg-red-500' : 'bg-green-500'}`} 
                  style={{ width: budget >= 9000000 ? '0%' : `${Math.min(100, Math.max(0, (spent / budget) * 100))}%` }} 
                />
              </div>
            </div>

            {/* Players Count */}
            <div className="flex flex-col shrink-0">
              <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest mb-1">Гравців</span>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white">{playersCount}</span>
                <span className="text-xs text-white/30 font-bold">/ {targetCount}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-4 sm:pl-6 ml-2 sm:ml-0">
              <button 
                onClick={clearTeam}
                className="p-2 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                title="Очистити склад"
              >
                <RefreshCcw className="w-5 h-5" />
              </button>
              <Link
                href="/dream-team/saved"
                className="p-2 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2"
                title="Мої команди"
              >
                <List className="w-5 h-5" />
                <span className="text-sm font-bold hidden sm:inline">Список</span>
              </Link>
              <button 
                onClick={handleSave}
                disabled={!isComplete || isSaving}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                  isComplete && !isSaving
                    ? "bg-[#ee2e24] text-white hover:bg-red-600 shadow-lg shadow-red-500/20" 
                    : "bg-white/10 text-white/50 cursor-not-allowed"
                }`}
              >
                {isSaving ? (
                  <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {isSaving ? "Збереження..." : "Зберегти"}
              </button>
            </div>
          </div>
        </div>

        {/* Pitch Display */}
        <div className="w-full flex-1 p-4 sm:p-8 flex items-center justify-center relative overflow-y-auto scrollbar-thin">
          <DreamTeamPitch 
            onSlotClick={(index, position, type) => {
              toast.info(`Оберіть гравця зі списку!`);
              setActiveSlot({ index, position, type });
            }}
          />
        </div>
      </div>

      {/* Modal for Player Selection */}
      {activeSlot && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-0 sm:p-6 animate-in fade-in duration-200">
          <div className="w-full h-full sm:h-[85vh] sm:max-h-[800px] sm:max-w-md bg-[#00141e] sm:rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col">
            <PlayerSelectorSidebar 
              activeSlot={activeSlot} 
              onClose={() => setActiveSlot(null)} 
            />
          </div>
        </div>
      )}

    </div>
  );
}
