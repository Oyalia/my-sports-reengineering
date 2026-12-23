"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { Trophy, Shield, Search, ArrowRight, Activity, Medal } from "lucide-react";
import { Twemoji } from "@/components/ui/Twemoji";
import { SportImage } from "@/components/catalog/SportImage";
import { getTeams } from "@/actions/catalog";

interface TierListLeagueItem {
  id: string;
  slug?: string | null;
  name: string;
  logo?: string | null;
  country?: string | null;
  countryCode?: string | null;
  sportType?: string;
  _count?: { teams?: number };
}

interface TierListTeamItem {
  id: string;
  slug?: string | null;
  name: string;
  logo?: string | null;
  country?: string | null;
  leagues?: { name: string }[];
  _count?: { players?: number };
}

interface TierListsClientProps {
  initialLeagues: TierListLeagueItem[];
  initialTeams: TierListTeamItem[];
}

export function TierListsClient({ initialLeagues, initialTeams }: TierListsClientProps) {
  const [activeTab, setActiveTab] = useState<"leagues" | "teams">("leagues");
  
  // Search state
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const [teams, setTeams] = useState<TierListTeamItem[]>(initialTeams);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch teams when searching
  useEffect(() => {
    if (activeTab !== "teams") return;
    
    startTransition(async () => {
      if (debouncedSearch.trim() === "") {
        setTeams(initialTeams);
        return;
      }
      const res = await getTeams({ search: debouncedSearch, pageSize: 30 });
      if (res.success && res.data) {
        setTeams(res.data);
      }
    });
  }, [debouncedSearch, activeTab, initialTeams]);

  const filteredLeagues = initialLeagues.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-24">
      
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0a0f1a] via-[#050505] to-[#110505] border border-white/5 p-8 sm:p-16 mt-4 shadow-2xl">
        {/* Abstract Glowing Blobs */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#ee2e24]/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#3b82f6]/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tighter leading-[1.1] mb-6 drop-shadow-lg">
            Створюй ідеальні <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-purple-500 to-blue-500">
              Рейтинги
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/50 max-w-2xl font-medium">
            Створюй власні тир-листи ліг або оцінюй рівень гравців улюбленого клубу. Перетягуй картки та формуй ідеальну ієрархію.
          </p>
        </div>
      </div>

      {/* Main Interactive Container */}
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Custom Tabs */}
        <div className="flex items-center justify-center">
          <div className="inline-flex p-1.5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
            <button
              onClick={() => { setActiveTab("leagues"); setSearch(""); }}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${
                activeTab === "leagues" 
                  ? "bg-white/10 text-white shadow-lg border border-white/10" 
                  : "text-white/40 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Trophy className={`w-5 h-5 ${activeTab === "leagues" ? "text-[#ee2e24]" : "text-current"}`} />
              Ліги
            </button>
            <button
              onClick={() => { setActiveTab("teams"); setSearch(""); }}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${
                activeTab === "teams" 
                  ? "bg-white/10 text-white shadow-lg border border-white/10" 
                  : "text-white/40 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Shield className={`w-5 h-5 ${activeTab === "teams" ? "text-[#3b82f6]" : "text-current"}`} />
              Клуби
            </button>
          </div>
        </div>

        {/* Dynamic Search Bar */}
        <div className="relative max-w-2xl mx-auto group">
          <div className={`absolute inset-0 bg-gradient-to-r blur-xl opacity-20 transition-all group-focus-within:opacity-40 rounded-3xl ${
            activeTab === "leagues" ? "from-red-500 to-orange-500" : "from-blue-500 to-purple-500"
          }`} />
          <div className="relative bg-[#0d0d0d] border border-white/10 rounded-2xl flex items-center overflow-hidden shadow-2xl transition-all focus-within:border-white/30 focus-within:bg-[#111]">
            <Search className={`ml-6 w-6 h-6 transition-colors ${
              activeTab === "leagues" ? "text-[#ee2e24]" : "text-[#3b82f6]"
            }`} />
            <input 
              type="text" 
              placeholder={activeTab === "leagues" ? "Знайти лігу (напр. Premier League)..." : "Знайти клуб (напр. Real Madrid)..."} 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-5 px-4 text-lg text-white placeholder:text-white/30 focus:outline-none"
            />
            {isPending && (
              <div className="mr-6">
                <Activity className="w-5 h-5 text-white/40 animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Results Grid */}
        <div className="pt-8">
          {activeTab === "leagues" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredLeagues.map(league => (
                <Link 
                  key={league.id} 
                  href={`/tier-lists/league/${league.slug || league.id}`}
                  className="group relative bg-white/5 border border-white/10 hover:border-[#ee2e24]/50 rounded-2xl p-5 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#ee2e24]/10 no-underline overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#ee2e24]/5 rounded-bl-full -mr-4 -mt-4 transition-all group-hover:bg-[#ee2e24]/10 group-hover:scale-110" />
                  <div className="relative z-10 flex flex-col gap-4">
                    <div className="w-14 h-14 bg-black/50 rounded-xl p-2.5 shadow-inner border border-white/5">
                      <SportImage src={league.logo} alt={league.name} className="w-full h-full object-contain" fallback={<Trophy className="w-6 h-6 text-white/50" />} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white group-hover:text-[#ee2e24] transition-colors line-clamp-1">{league.name}</h3>
                      <div className="flex items-center gap-2 mt-1 text-sm text-white/40">
                        {league.countryCode ? <Twemoji emoji={league.countryCode} className="w-4 h-4" /> : <Medal className="w-4 h-4" />}
                        <span className="truncate">{league.country || "Міжнародний"}</span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/30 group-hover:text-white/70 transition-colors">
                      <span>Створити</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
              {filteredLeagues.length === 0 && (
                <div className="col-span-full py-20 text-center flex flex-col items-center justify-center gap-4 text-white/30">
                  <Search className="w-12 h-12 opacity-20" />
                  <p className="text-xl font-medium">Ліг не знайдено</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "teams" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {teams.map(team => (
                <Link 
                  key={team.id} 
                  href={`/tier-lists/team/${team.slug || team.id}`}
                  className="group relative bg-white/5 border border-white/10 hover:border-[#3b82f6]/50 rounded-2xl p-5 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#3b82f6]/10 no-underline overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#3b82f6]/5 rounded-bl-full -mr-4 -mt-4 transition-all group-hover:bg-[#3b82f6]/10 group-hover:scale-110" />
                  <div className="relative z-10 flex flex-col gap-4">
                    <div className="w-14 h-14 bg-black/50 rounded-xl p-2.5 shadow-inner border border-white/5">
                      <SportImage src={team.logo} alt={team.name} className="w-full h-full object-contain" fallback={<Shield className="w-6 h-6 text-white/50" />} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white group-hover:text-[#3b82f6] transition-colors line-clamp-1">{team.name}</h3>
                      <div className="flex items-center gap-2 mt-1 text-sm text-white/40">
                        <span className="truncate">{team.leagues?.[0]?.name ?? "Клуб"}</span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/30 group-hover:text-white/70 transition-colors">
                      <span>Створити</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
              {teams.length === 0 && !isPending && (
                <div className="col-span-full py-20 text-center flex flex-col items-center justify-center gap-4 text-white/30">
                  <Search className="w-12 h-12 opacity-20" />
                  <p className="text-xl font-medium">Клубів не знайдено</p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
