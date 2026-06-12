import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedVote {
  id: string; // e.g. "FOOTBALL_MVP_2026"
  sport: string;
  category: string;
  categoryLabel: string;
  candidateId: string;
  candidateName: string;
  candidateImage: string | null;
  date: string;
}

interface SavedVotesState {
  savedVotes: SavedVote[];
  saveVote: (vote: SavedVote) => void;
  deleteVote: (id: string) => void;
}

export const useSavedVotesStore = create<SavedVotesState>()(
  persist(
    (set) => ({
      savedVotes: [],
      saveVote: (vote) => set((state) => {
        // Prevent multiple votes for the exact same category
        const filtered = state.savedVotes.filter(v => v.id !== vote.id);
        return { savedVotes: [vote, ...filtered] };
      }),
      deleteVote: (id) => set((state) => ({
        savedVotes: state.savedVotes.filter((v) => v.id !== id)
      })),
    }),
    {
      name: 'mysports-saved-votes',
    }
  )
);
