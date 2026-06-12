import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TierDef, TierItemDef } from "@/components/tier-list/TierListBoard";

export interface SavedTierList {
  id: string;
  title: string;
  date: string;
  itemType: "player" | "team";
  tiers: TierDef[];
  unranked: TierItemDef[];
}

interface SavedTierListsState {
  savedLists: SavedTierList[];
  saveList: (list: SavedTierList) => void;
  deleteList: (id: string) => void;
}

export const useSavedTierListsStore = create<SavedTierListsState>()(
  persist(
    (set) => ({
      savedLists: [],
      saveList: (list) => set((state) => ({ 
        savedLists: [list, ...state.savedLists.filter(l => l.id !== list.id)] 
      })),
      deleteList: (id) => set((state) => ({ 
        savedLists: state.savedLists.filter((l) => l.id !== id) 
      })),
    }),
    {
      name: 'mysports-saved-tier-lists',
    }
  )
);
