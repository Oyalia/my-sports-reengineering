"use client";

import { useState, useEffect } from "react";
import { PlayerPosition } from "@prisma/client";
import { useDreamTeamStore, FantasyPlayer } from "@/store/useDreamTeamStore";
import { Search, X } from "lucide-react";
import { PlayerAvatar } from "../catalog/PlayerAvatar";
import { getPlayers } from "@/actions/catalog";
import { parsePlayerExtendedData } from "@/components/players/types";
import { computePlayerFantasyPrice } from "@/lib/domain/fantasy";

interface PlayerSelectorSidebarProps {
  activeSlot: { index: number; position: string; type: "starting" | "bench" } | null;
  onClose: () => void;
}

export function PlayerSelectorSidebar({ activeSlot, onClose }: PlayerSelectorSidebarProps) {
  const { addPlayer, getRemainingBudget, sport } = useDreamTeamStore();
  const [search, setSearch] = useState("");
  const [players, setPlayers] = useState<FantasyPlayer[]>([]);
  const [loading, setLoading] = useState(false);

  // Map the strict DB position to the simplified position we use
  // We need to fetch players based on the position requested by the slot.
  useEffect(() => {
    if (!activeSlot) return;

    const fetchPlayers = async () => {
      setLoading(true);
      // Wait, we need to map position correctly.
      // activeSlot.position is "GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"
      try {
        const validPosition =
          sport !== "BASKETBALL" &&
          activeSlot.position !== "ANY" &&
          Object.values(PlayerPosition).includes(activeSlot.position as PlayerPosition)
            ? (activeSlot.position as PlayerPosition)
            : undefined;

        const res = await getPlayers({
          sportType: sport,
          position: validPosition,
          search: search,
          page: 1,
        });

        if (res.success && res.data) {
          const mapped: FantasyPlayer[] = res.data.map((p) => {
            const ext = parsePlayerExtendedData(p.extendedData);
            return {
              id: p.id,
              name: p.name,
              teamName: p.team?.name || "Вільний агент",
              position: p.position,
              price: computePlayerFantasyPrice(p.marketValue),
              image: p.image ?? undefined,
              rating: ext.overallRating || 80,
            };
          });

          setPlayers(mapped.sort((a, b) => b.rating - a.rating));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchPlayers, 300);
    return () => clearTimeout(debounce);
  }, [activeSlot, search, sport]);

  if (!activeSlot) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white/30 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
          <Search className="w-8 h-8" />
        </div>
        <h3 className="text-sm font-bold text-white mb-2">Оберіть слот</h3>
        <p className="text-xs">Натисніть на будь-яку пусту позицію на полі, щоб знайти гравця.</p>
      </div>
    );
  }

  const positionLabels: Record<string, string> = {
    "GOALKEEPER": "Воротарів",
    "DEFENDER": "Захисників",
    "MIDFIELDER": "Півзахисників",
    "FORWARD": "Нападників",
    "POINT_GUARD": "Розігруючих",
    "SHOOTING_GUARD": "Атакуючих захисників",
    "SMALL_FORWARD": "Легких форвардів",
    "POWER_FORWARD": "Важких форвардів",
    "CENTER": "Центрових",
    "ANY": "Гравців"
  };

  const handleSelect = (player: FantasyPlayer) => {
    const success = addPlayer(player, activeSlot.type, activeSlot.index);
    if (success) {
      onClose(); // Close the sidebar if successfully added
    } else {
      // Could show a toast here if budget exceeded or too many players from same team
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#001018] relative">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
        <div className="flex flex-col">
          <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Пошук</span>
          <span className="text-sm font-bold text-white">{positionLabels[activeSlot.position]}</span>
        </div>
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-white/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input 
            type="text" 
            placeholder="Ім'я гравця..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors placeholder:text-white/30"
          />
        </div>
      </div>

      {/* Players List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
        {loading ? (
          <div className="flex justify-center p-8">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : players.length === 0 ? (
          <div className="text-center text-white/40 text-xs p-8">
            Гравців не знайдено
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {players.map(player => {
              const remaining = getRemainingBudget();
              const canAfford = remaining >= player.price;

              return (
                <div 
                  key={player.id}
                  onClick={() => canAfford && handleSelect(player)}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer group ${
                    canAfford 
                      ? "hover:bg-white/5 border border-transparent hover:border-white/10" 
                      : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  {/* Avatar & Rating */}
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-full border border-white/10 bg-black/40 overflow-hidden">
                      <PlayerAvatar src={player.image} alt={player.name} seed={player.id} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-black flex items-center justify-center text-[9px] font-black text-white border border-white/20">
                      {player.rating}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-xs font-bold text-white truncate group-hover:text-purple-400 transition-colors">
                      {player.name}
                    </span>
                    <span className="text-[10px] text-white/50 truncate">
                      {player.teamName}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex flex-col items-end shrink-0">
                    <span className={`text-xs font-black ${canAfford ? 'text-green-400' : 'text-red-500'}`}>
                      {player.price >= 1000 ? `${(player.price/1000).toFixed(1)}M` : `${player.price}K`}
                    </span>
                    {!canAfford && (
                      <span className="text-[8px] text-red-500 uppercase tracking-widest font-bold">
                        Задорого
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
