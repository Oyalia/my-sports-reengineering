"use client";

import { SportImage } from "@/components/catalog/SportImage";
import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import "@/app/catalog/catalog.css";

const TIERS = [
  { id: "S", label: "S - Претенденти на ЛЧ", color: "bg-[#ff7f7f]" },
  { id: "A", label: "A - Еліта", color: "bg-[#ffbf7f]" },
  { id: "B", label: "B - Темні конячки", color: "bg-[#ffff7f]" },
  { id: "C", label: "C - Міцні середняки", color: "bg-[#7fff7f]" },
  { id: "D", label: "D - Розгром", color: "bg-[#7fffff]" },
];

export default function TierListClient({ initialClubs }: { initialClubs: { id: string, name: string, logo: string }[] }) {
  const [unassigned, setUnassigned] = useState(initialClubs);
  const [tiers, setTiers] = useState<Record<string, typeof initialClubs>>(
    TIERS.reduce((acc, t) => ({ ...acc, [t.id]: [] }), {})
  );

  const handleDragStart = (e: React.DragEvent, clubId: string, sourceTier: string) => {
    e.dataTransfer.setData("clubId", clubId);
    e.dataTransfer.setData("sourceTier", sourceTier);
  };

  const handleDrop = (e: React.DragEvent, targetTier: string) => {
    e.preventDefault();
    const clubId = e.dataTransfer.getData("clubId");
    const sourceTier = e.dataTransfer.getData("sourceTier");

    if (sourceTier === targetTier) return;

    let club;
    if (sourceTier === "unassigned") {
      club = unassigned.find((c) => c.id === clubId);
      setUnassigned((prev) => prev.filter((c) => c.id !== clubId));
    } else {
      club = tiers[sourceTier].find((c) => c.id === clubId);
      setTiers((prev) => ({
        ...prev,
        [sourceTier]: prev[sourceTier].filter((c) => c.id !== clubId),
      }));
    }

    if (club) {
      if (targetTier === "unassigned") {
        setUnassigned((prev) => [...prev, club!]);
      } else {
        setTiers((prev) => ({
          ...prev,
          [targetTier]: [...prev[targetTier], club!],
        }));
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="catalog-bg min-h-screen relative">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tight drop-shadow-xl">Тир-лист Клубів 25/26</h1>
            <p className="text-white/50 mt-1">Розподіли команди з нашої бази даних за рівнем сили.</p>
          </div>
          <button onClick={() => toast.success("Тир-лист збережено!")} className="btn-premium px-6 py-2.5 rounded-xl font-bold flex items-center gap-2">
            <Save className="w-4 h-4" /> Зберегти
          </button>
        </div>

        {/* Tier Board */}
        <div className="bg-[#001018] border border-white/10 rounded-2xl overflow-hidden shadow-2xl mb-8">
          {TIERS.map((tier) => (
            <div 
              key={tier.id} 
              className="flex border-b border-white/5 last:border-0 min-h-[100px]"
              onDrop={(e) => handleDrop(e, tier.id)}
              onDragOver={handleDragOver}
            >
              <div className={`w-32 shrink-0 ${tier.color} flex items-center justify-center p-4 border-r border-black/20`}>
                <span className="text-black font-black text-center leading-tight drop-shadow-sm">{tier.label}</span>
              </div>
              <div className="flex-1 p-3 flex flex-wrap gap-3 bg-white/[0.02]">
                {tiers[tier.id].map((club) => (
                  <div
                    key={club.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, club.id, tier.id)}
                    className="w-20 h-20 bg-white/10 rounded-xl flex flex-col items-center justify-center p-2 cursor-grab active:cursor-grabbing hover:bg-white/20 transition-colors border border-white/10 shadow-lg"
                  >
                    <SportImage src={club.logo} alt={club.name} className="w-10 h-10 object-contain mb-1 drop-shadow-md" />
                    <span className="text-[10px] text-white font-bold text-center leading-tight truncate w-full">{club.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Unassigned Bank */}
        <div 
          className="bg-[#001e28] border border-white/10 rounded-2xl p-6 shadow-xl"
          onDrop={(e) => handleDrop(e, "unassigned")}
          onDragOver={handleDragOver}
        >
          <h3 className="text-white/70 font-bold uppercase tracking-widest text-sm mb-4">Доступні команди</h3>
          <div className="flex flex-wrap gap-4 min-h-[100px]">
            {unassigned.length === 0 && (
              <div className="w-full h-full flex items-center justify-center text-white/20 font-semibold italic">Всі команди розподілено!</div>
            )}
            {unassigned.map((club) => (
              <div
                key={club.id}
                draggable
                onDragStart={(e) => handleDragStart(e, club.id, "unassigned")}
                className="w-24 h-24 bg-white/5 rounded-xl flex flex-col items-center justify-center p-3 cursor-grab active:cursor-grabbing hover:bg-white/10 transition-colors border border-white/10"
              >
                <SportImage src={club.logo} alt={club.name} className="w-12 h-12 object-contain mb-2 drop-shadow-lg" />
                <span className="text-xs text-white font-bold text-center leading-tight truncate w-full">{club.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
