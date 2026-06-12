"use client";

import { useEffect, useState } from "react";
import { Award, Shield, Users, Star } from "lucide-react";
import { getFavorites } from "@/components/catalog/CatalogSidebar";
import Link from "next/link";

export function UserStatsClient({ fantasyCount }: { fantasyCount: number }) {
  const [clubsCount, setClubsCount] = useState(0);
  const [playersCount, setPlayersCount] = useState(0);
  const [matchesCount, setMatchesCount] = useState(0);

  useEffect(() => {
    const updateStats = () => {
      const favs = getFavorites();
      setClubsCount(favs.filter(f => f.type === "team").length);
      setPlayersCount(favs.filter(f => f.type === "player").length);
      setMatchesCount(favs.filter(f => (f.type as string) === "match").length);
    };

    updateStats();
    window.addEventListener("favs-changed", updateStats);
    return () => window.removeEventListener("favs-changed", updateStats);
  }, []);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
        <div className="absolute top-0 right-0 w-20 h-20 bg-[#f59e0b] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
          <Award className="h-6 w-6 text-[#f59e0b]" />
        </div>
        <span className="text-3xl font-black text-white tracking-tighter">{fantasyCount}</span>
        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Dream Teams</span>
      </div>
      
      <Link href="/favorites" className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden hover:border-[#3b82f6]/30 transition-colors">
        <div className="absolute top-0 right-0 w-20 h-20 bg-[#3b82f6] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3b82f6]/20 to-transparent border border-[#3b82f6]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
          <Shield className="h-6 w-6 text-[#3b82f6]" />
        </div>
        <span className="text-3xl font-black text-white tracking-tighter">{clubsCount}</span>
        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Улюблені клуби</span>
      </Link>
      
      <Link href="/favorites" className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden hover:border-[#10b981]/30 transition-colors">
        <div className="absolute top-0 right-0 w-20 h-20 bg-[#10b981] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10b981]/20 to-transparent border border-[#10b981]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
          <Users className="h-6 w-6 text-[#10b981]" />
        </div>
        <span className="text-3xl font-black text-white tracking-tighter">{playersCount}</span>
        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Гравці</span>
      </Link>
      
      <Link href="/favorites" className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden hover:border-[#ee2e24]/30 transition-colors">
        <div className="absolute top-0 right-0 w-20 h-20 bg-[#ee2e24] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ee2e24]/20 to-transparent border border-[#ee2e24]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
          <Star className="h-6 w-6 text-[#ee2e24]" />
        </div>
        <span className="text-3xl font-black text-white tracking-tighter">{matchesCount}</span>
        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Збережені матчі</span>
      </Link>
    </div>
  );
}
