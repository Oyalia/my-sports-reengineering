import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SportType = "FOOTBALL" | "BASKETBALL" | "HOCKEY" | "TENNIS";

export interface FantasyPlayer {
  id: string;
  name: string;
  teamName: string;
  position: string;
  price: number;
  image?: string;
  rating: number;
}

export type FormationType = 
  | "4-4-2" | "4-3-3" | "3-5-2" | "3-4-3" | "4-2-3-1" | "5-3-2" 
  | "BASKETBALL_STANDARD" | "BASKETBALL_SMALL" | "BASKETBALL_BIG" 
  | "HOCKEY_STANDARD" | "HOCKEY_OFFENSIVE" | "HOCKEY_DEFENSIVE"
  | "TENNIS_STANDARD" | "TENNIS_SINGLES" | "TENNIS_DOUBLES";

interface DreamTeamState {
  sport: SportType;
  teamName: string;
  formation: FormationType;
  budget: number;
  
  startingXI: (FantasyPlayer | null)[];
  bench: (FantasyPlayer | null)[];
  
  captainId: string | null;
  viceCaptainId: string | null;

  setSport: (sport: SportType) => void;
  setTeamName: (name: string) => void;
  setFormation: (formation: FormationType) => void;
  addPlayer: (player: FantasyPlayer, slotType: 'starting' | 'bench', index: number) => boolean;
  removePlayer: (playerId: string) => void;
  setCaptain: (playerId: string) => void;
  setViceCaptain: (playerId: string) => void;
  clearTeam: () => void;
  getRemainingBudget: () => number;
  setBudget: (budget: number) => void;
}

const DEFAULT_BUDGET = 100_000; // 100M

export const useDreamTeamStore = create<DreamTeamState>()(
  persist(
    (set, get) => ({
      sport: "FOOTBALL",
      teamName: "Моя Dream Team",
      formation: "4-3-3",
      budget: DEFAULT_BUDGET,
      startingXI: Array(11).fill(null),
      bench: Array(4).fill(null),
      captainId: null,
      viceCaptainId: null,

      setSport: (sport) => {
        set({ 
          sport, 
          formation: sport === "BASKETBALL" ? "BASKETBALL_STANDARD" : sport === "HOCKEY" ? "HOCKEY_STANDARD" : sport === "TENNIS" ? "TENNIS_SINGLES" : "4-3-3",
          startingXI: Array(sport === "BASKETBALL" ? 5 : sport === "HOCKEY" ? 6 : sport === "TENNIS" ? 2 : 11).fill(null),
          bench: Array(sport === "BASKETBALL" ? 3 : sport === "HOCKEY" ? 2 : sport === "TENNIS" ? 0 : 4).fill(null),
          captainId: null,
          viceCaptainId: null
        });
      },

      setTeamName: (name) => set({ teamName: name }),
      
      setFormation: (formation) => {
        const state = get();
        // If changing tennis formation, update array size
        if (state.sport === "TENNIS") {
          const newSize = formation === "TENNIS_DOUBLES" ? 4 : 2;
          const newStartingXI = Array(newSize).fill(null);
          // Keep existing players
          for (let i = 0; i < Math.min(newSize, state.startingXI.length); i++) {
            newStartingXI[i] = state.startingXI[i];
          }
          set({ formation, startingXI: newStartingXI });
        } else {
          set({ formation });
        }
      },
      
      setBudget: (budget) => set({ budget }),

      getRemainingBudget: () => {
        const state = get();
        const startingCost = state.startingXI.reduce((sum, p) => sum + (p?.price || 0), 0);
        const benchCost = state.bench.reduce((sum, p) => sum + (p?.price || 0), 0);
        return state.budget - startingCost - benchCost;
      },

      addPlayer: (player, slotType, index) => {
        const state = get();
        
        // Check if player is already in the team
        const inStarting = state.startingXI.find(p => p?.id === player.id);
        const inBench = state.bench.find(p => p?.id === player.id);
        if (inStarting || inBench) return false;

        // Check budget
        const currentRemaining = state.getRemainingBudget();
        // If placing over an existing player, we get their price back
        const targetSlot = slotType === 'starting' ? state.startingXI[index] : state.bench[index];
        const refund = targetSlot?.price || 0;
        
        if (currentRemaining + refund < player.price) {
          return false; // Not enough budget
        }

        // Limit maximum 3 players from the same team
        const allPlayers = [...state.startingXI, ...state.bench].filter(Boolean) as FantasyPlayer[];
        const fromSameTeam = allPlayers.filter(p => p.teamName === player.teamName).length;
        if (fromSameTeam >= 3 && targetSlot?.teamName !== player.teamName) {
          return false; // Max 3 players from same team
        }

        if (slotType === 'starting') {
          const newStarting = [...state.startingXI];
          newStarting[index] = player;
          set({ startingXI: newStarting });
        } else {
          const newBench = [...state.bench];
          newBench[index] = player;
          set({ bench: newBench });
        }
        
        return true;
      },

      removePlayer: (playerId) => {
        const state = get();
        
        const newStarting = state.startingXI.map(p => p?.id === playerId ? null : p);
        const newBench = state.bench.map(p => p?.id === playerId ? null : p);
        
        set({
          startingXI: newStarting,
          bench: newBench,
          captainId: state.captainId === playerId ? null : state.captainId,
          viceCaptainId: state.viceCaptainId === playerId ? null : state.viceCaptainId,
        });
      },

      setCaptain: (playerId) => {
        const state = get();
        set({
          captainId: playerId,
          viceCaptainId: state.viceCaptainId === playerId ? null : state.viceCaptainId
        });
      },

      setViceCaptain: (playerId) => {
        const state = get();
        set({
          viceCaptainId: playerId,
          captainId: state.captainId === playerId ? null : state.captainId
        });
      },

      clearTeam: () => {
        const state = get();
        const tennisSize = state.formation === "TENNIS_DOUBLES" ? 4 : 2;
        set({
          startingXI: Array(state.sport === "BASKETBALL" ? 5 : state.sport === "HOCKEY" ? 6 : state.sport === "TENNIS" ? tennisSize : 11).fill(null),
          bench: Array(state.sport === "BASKETBALL" ? 3 : state.sport === "HOCKEY" ? 2 : state.sport === "TENNIS" ? 0 : 4).fill(null),
          captainId: null,
          viceCaptainId: null
        });
      },

    }),
    {
      name: 'mysports-dream-team-draft',
      // skip hydration issues by only syncing part of the state if needed
    }
  )
);
