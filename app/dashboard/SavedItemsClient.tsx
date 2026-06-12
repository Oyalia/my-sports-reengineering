"use client";

import { useSavedTierListsStore } from "@/store/useSavedTierListsStore";
import { useSavedVotesStore } from "@/store/useSavedVotesStore";
import { ListOrdered, Trophy, Calendar, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SportIcon } from "@/components/catalog/SportIcon";
import { SportType } from "@prisma/client";
import { SportImage } from "@/components/catalog/SportImage";

export function SavedItemsClient() {
  const { savedLists, deleteList } = useSavedTierListsStore();
  const { savedVotes, deleteVote } = useSavedVotesStore();

  if (savedLists.length === 0 && savedVotes.length === 0) return null;

  return (
    <div className="space-y-6 mt-6">
      
      {savedLists.length > 0 && (
        <section className="glass-card border border-[#f59e0b]/20 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#f59e0b] rounded-full blur-[80px] opacity-10 pointer-events-none" />
          <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
            <ListOrdered className="w-6 h-6 text-[#f59e0b]" /> Збережені Тир-листи
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
            {savedLists.map((list) => (
              <div key={list.id} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between group hover:border-[#f59e0b]/30 transition-colors">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-black text-white text-lg line-clamp-1">{list.title}</h4>
                    <button 
                      onClick={() => deleteList(list.id)}
                      className="text-white/20 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/40 mb-4">
                    <Calendar className="w-3 h-3" />
                    {new Date(list.date).toLocaleDateString("uk-UA")}
                  </div>
                </div>
                
                <div className="flex flex-col gap-1 mb-4">
                  {list.tiers.slice(0, 3).map(t => (
                    <div key={t.id} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded flex items-center justify-center font-black text-[10px] text-black" style={{ backgroundColor: t.color }}>
                        {t.label}
                      </div>
                      <div className="flex -space-x-2">
                        {t.items.slice(0, 5).map(item => (
                          <div key={item.id} className="w-6 h-6 rounded-full border-2 border-black overflow-hidden bg-white/10">
                            <SportImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {t.items.length > 5 && (
                          <div className="w-6 h-6 rounded-full border-2 border-black bg-white/20 flex items-center justify-center text-[8px] font-bold text-white">
                            +{t.items.length - 5}
                          </div>
                        )}
                        {t.items.length === 0 && (
                          <span className="text-[10px] text-white/20 ml-2">-</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {savedVotes.length > 0 && (
        <section className="glass-card border border-yellow-500/20 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-yellow-500 rounded-full blur-[80px] opacity-10 pointer-events-none" />
          <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
            <Trophy className="w-6 h-6 text-yellow-500" /> Твої Голоси (Голосування)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
            {savedVotes.map((vote) => (
              <div key={vote.id} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4 group hover:border-yellow-500/30 transition-colors">
                <div className="w-16 h-16 rounded-xl bg-white/5 overflow-hidden flex-shrink-0">
                  <SportImage src={vote.candidateImage} alt={vote.candidateName} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-yellow-500 mb-1">
                    <SportIcon sportType={vote.sport as SportType} className="w-3 h-3" />
                    <span className="truncate">{vote.categoryLabel}</span>
                  </div>
                  <h4 className="font-black text-white text-base truncate">{vote.candidateName}</h4>
                  <div className="text-[10px] text-white/40 mt-1 flex justify-between items-center">
                     <span>{new Date(vote.date).toLocaleDateString("uk-UA")}</span>
                     <button onClick={() => deleteVote(vote.id)} className="text-white/20 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
