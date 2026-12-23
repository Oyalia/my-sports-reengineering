"use client";

import { useState, useEffect, useTransition, type ComponentType } from "react";
import { Trophy, Shield, Star, Activity, CheckCircle2, User, Save } from "lucide-react";
import { SportType } from "@prisma/client";
import { SportIcon } from "@/components/catalog/SportIcon";
import { getAwardCandidates } from "@/actions/awards";
import { SportImage } from "@/components/catalog/SportImage";
import { useSavedVotesStore } from "@/store/useSavedVotesStore";

interface AwardCandidate {
  id: string;
  name: string;
  image: string | null;
  position: string;
  team: { name: string; logo: string | null } | null;
}

const SPORTS = [
  { id: "FOOTBALL", label: "Футбол" },
  { id: "BASKETBALL", label: "Баскетбол" },
  { id: "HOCKEY", label: "Хокей" },
  { id: "TENNIS", label: "Теніс" },
];

const CATEGORIES: Record<string, { id: string; label: string; icon: ComponentType<{ className?: string }> }[]> = {
  FOOTBALL: [
    { id: "MVP", label: "Золотий М'яч (MVP)", icon: Trophy },
    { id: "BEST_GOALKEEPER", label: "Найкращий Воротар", icon: Shield },
    { id: "BEST_DEFENDER", label: "Найкращий Захисник", icon: Shield },
    { id: "ROOKIE", label: "Найкращий Молодий", icon: Star },
  ],
  BASKETBALL: [
    { id: "MVP", label: "MVP Сезону", icon: Trophy },
    { id: "BEST_DEFENDER", label: "Захисник Року", icon: Shield },
    { id: "ROOKIE", label: "Новачок Року", icon: Star },
  ],
  HOCKEY: [
    { id: "MVP", label: "Hart Trophy (MVP)", icon: Trophy },
    { id: "BEST_GOALKEEPER", label: "Vezina Trophy", icon: Shield },
    { id: "BEST_DEFENDER", label: "Norris Trophy", icon: Shield },
    { id: "ROOKIE", label: "Calder Trophy", icon: Star },
  ],
  TENNIS: [
    { id: "MVP", label: "Гравець Року", icon: Trophy },
    { id: "ROOKIE", label: "Відкриття Року", icon: Star },
  ],
};

export default function BallonDorClient() {
  const [sport, setSport] = useState<SportType>("FOOTBALL");
  const [category, setCategory] = useState<string>("MVP");
  const [candidates, setCandidates] = useState<AwardCandidate[]>([]);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [votedFor, setVotedFor] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSaved, setIsSaved] = useState(false);

  const saveVote = useSavedVotesStore((state) => state.saveVote);

  const handleSelectSport = (nextSport: SportType) => {
    setSport(nextSport);
    const defaultCat = CATEGORIES[nextSport]?.[0]?.id || "MVP";
    setCategory(defaultCat);
    setVotedFor(null);
  };

  useEffect(() => {
    startTransition(async () => {
      const res = await getAwardCandidates(sport, category);
      if (res.success && res.data) {
        setCandidates(res.data);

        const newVotes: Record<string, number> = {};
        res.data.forEach((c) => {
          newVotes[c.id] = Math.floor(Math.random() * 50000) + 5000;
        });
        setVotes(newVotes);
        setVotedFor(null);
      }
    });
  }, [sport, category]);

  const handleVote = (id: string) => {
    if (votedFor) return;
    setVotedFor(id);
    setVotes(prev => ({
      ...prev,
      [id]: prev[id] + 1
    }));

    const candidate = candidates.find(c => c.id === id);
    if (candidate) {
      const activeCat = CATEGORIES[sport]?.find(c => c.id === category);
      saveVote({
        id: `${sport}_${category}_${new Date().getFullYear()}`,
        sport,
        category,
        categoryLabel: activeCat?.label || category,
        candidateId: id,
        candidateName: candidate.name,
        candidateImage: candidate.image,
        date: new Date().toISOString()
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-12 pb-24">
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1a1500] via-[#0f0a00] to-[#050505] border border-yellow-500/20 p-8 sm:p-16 mt-4 shadow-2xl">
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tighter leading-[1.1] mb-6 drop-shadow-lg">
            Обирай <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-200 to-yellow-600">
              Найкращих
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/50 max-w-2xl font-medium">
            Віддавай свій голос за найкращих гравців у різних категоріях та видах спорту. Твій голос впливає на глобальний рейтинг!
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header with Save Button */}
        <div className="flex items-center justify-between px-4">
          <h2 className="text-2xl font-black text-white">Категорії</h2>
          {votedFor && (
            <button 
              disabled={isSaved}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all shadow-lg ${
                isSaved ? "bg-green-500 text-white" : "bg-yellow-500 hover:bg-yellow-400 text-black hover:-translate-y-1"
              }`}
            >
              {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span className="hidden sm:inline">{isSaved ? "Голос збережено!" : "Автозбереження..."}</span>
            </button>
          )}
        </div>

        {/* Sport Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {SPORTS.map(s => (
            <button
              key={s.id}
              onClick={() => handleSelectSport(s.id as SportType)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
                sport === s.id
                  ? "bg-gradient-to-r from-yellow-600 to-yellow-500 text-black shadow-lg shadow-yellow-500/20"
                  : "bg-white/5 text-white/40 hover:text-white/80 hover:bg-white/10 border border-white/5"
              }`}
            >
              <SportIcon sportType={s.id as SportType} className="w-5 h-5" />
              {s.label}
            </button>
          ))}
        </div>

        {/* Category Selector */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {CATEGORIES[sport]?.map(cat => {
            const Icon = cat.icon;
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                  isActive
                    ? "bg-white/10 border-yellow-500/50 text-white shadow-[0_0_15px_rgba(234,179,8,0.2)]"
                    : "bg-transparent border-white/10 text-white/40 hover:border-white/30 hover:text-white/80"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-yellow-500" : "text-current"}`} />
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Candidates Grid */}
        <div className="pt-8">
          {isPending ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4 text-white/30">
              <Activity className="w-12 h-12 animate-pulse text-yellow-500/50" />
              <p className="text-xl font-medium">Завантаження кандидатів...</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4 text-white/30">
              <Trophy className="w-12 h-12 opacity-20" />
              <p className="text-xl font-medium">Кандидатів у цій категорії не знайдено.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {candidates.map((candidate, idx) => {
                const playerVotes = votes[candidate.id] || 0;
                const percentage = totalVotes > 0 ? Math.round((playerVotes / totalVotes) * 100) : 0;
                const isWinner = Object.values(votes).every(v => playerVotes >= v);
                const hasVotedThis = votedFor === candidate.id;

                return (
                  <div 
                    key={candidate.id}
                    onClick={() => handleVote(candidate.id)}
                    className={`group relative overflow-hidden rounded-[2rem] border transition-all duration-300 cursor-pointer flex flex-col ${
                      votedFor 
                        ? hasVotedThis 
                          ? "bg-yellow-500/10 border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.2)] scale-[1.02]" 
                          : "bg-white/5 border-white/5 opacity-50 grayscale hover:opacity-100 hover:grayscale-0"
                        : "bg-white/5 border-white/10 hover:border-yellow-500/50 hover:-translate-y-2 hover:shadow-2xl hover:shadow-yellow-500/10"
                    }`}
                  >
                    {/* Rank Number */}
                    <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center font-black text-white/50 z-20">
                      #{idx + 1}
                    </div>

                    {/* Voted Checkmark */}
                    {hasVotedThis && (
                      <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center text-black z-20 shadow-lg">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                    )}

                    {/* Image Area */}
                    <div className="relative h-72 w-full bg-[#0a0a0a] flex items-end justify-center overflow-hidden">
                       <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
                       <SportImage 
                          src={candidate.image} 
                          alt={candidate.name} 
                          className="absolute bottom-0 w-full h-[95%] object-contain object-bottom transition-transform duration-500 group-hover:scale-105 z-0"
                          fallback={
                            <div className="absolute inset-0 flex items-center justify-center bg-[#0d1117]">
                              <SportImage
                                src={`https://api.dicebear.com/9.x/shapes/svg?seed=${candidate.id}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`}
                                alt={candidate.name}
                                className="absolute inset-0 w-full h-full opacity-60 mix-blend-screen object-cover"
                              />
                              <User className="relative z-10 w-1/2 h-1/2 text-white/70 drop-shadow-lg" />
                            </div>
                          }
                       />
                    </div>

                    {/* Content Area */}
                    <div className="relative z-20 p-6 flex-1 flex flex-col justify-end bg-gradient-to-t from-black to-black/80 -mt-10">
                      <div className="flex items-center gap-3 mb-2">
                        {candidate.team?.logo && (
                           <SportImage src={candidate.team.logo} alt={candidate.team.name} className="w-6 h-6 object-contain" />
                        )}
                        <span className="text-sm font-bold text-white/50 uppercase tracking-wider">{candidate.team?.name || "Вільний агент"}</span>
                      </div>
                      <h3 className="text-2xl font-black text-white mb-4 line-clamp-1 group-hover:text-yellow-400 transition-colors">
                        {candidate.name}
                      </h3>

                      {/* Vote Progress Bar */}
                      <div className="space-y-2 mt-auto">
                        <div className="flex justify-between text-sm font-bold">
                          <span className={votedFor ? "text-white" : "text-white/40 group-hover:text-white transition-colors"}>
                            {votedFor ? `${playerVotes.toLocaleString()} голосів` : "Голосувати"}
                          </span>
                          <span className={isWinner && votedFor ? "text-yellow-400" : "text-white/50"}>
                            {percentage}%
                          </span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                              isWinner ? "bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "bg-white/30"
                            }`}
                            style={{ width: votedFor ? `${percentage}%` : '0%' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
