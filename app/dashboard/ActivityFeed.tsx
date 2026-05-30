"use client";

import { useEffect, useState } from "react";
import { Activity, Bell } from "lucide-react";

export function ActivityFeed() {
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    // Initial mock activities
    const initialActivities = [
      { title: "Новий коментар", time: "2 год тому", desc: "До матчу Реал Мадрид - Барселона", color: "text-[#3b82f6]", bg: "bg-[#3b82f6]/10", timestamp: Date.now() - 2 * 3600000 },
      { title: "Трансфер", time: "5 год тому", desc: "Гравець доданий до улюблених", color: "text-[#10b981]", bg: "bg-[#10b981]/10", timestamp: Date.now() - 5 * 3600000 },
      { title: "Матч завершено", time: "Вчора", desc: "Матч Арсенал - Челсі (2:1)", color: "text-[#ee2e24]", bg: "bg-[#ee2e24]/10", timestamp: Date.now() - 24 * 3600000 },
    ];

    // Read predictions from localStorage
    try {
      const predictions = JSON.parse(localStorage.getItem("userPredictions") || "[]");
      const mappedPredictions = predictions.map((p: any) => ({
        title: "Прогноз на матч",
        time: "Щойно",
        desc: `Ти поставив на ${p.pickLabel} в матчі ${p.homeTeam} - ${p.awayTeam}`,
        color: "text-[#f59e0b]",
        bg: "bg-[#f59e0b]/10",
        timestamp: p.timestamp || Date.now()
      }));

      // Merge and sort
      const all = [...mappedPredictions, ...initialActivities].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
      setActivities(all);
    } catch (e) {
      setActivities(initialActivities);
    }
  }, []);

  return (
    <section className="glass-card p-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 mix-blend-overlay"></div>
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="text-lg font-black flex items-center gap-2 text-white">
          <Activity className="h-5 w-5 text-[#ee2e24]" /> Остання Активність
        </h3>
      </div>
      
      <div className="space-y-3 relative z-10">
        {activities.map((item, i) => (
          <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all group">
            <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${item.bg} ${item.color} shrink-0 group-hover:scale-110 transition-transform`}>
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-white group-hover:text-[#ee2e24] transition-colors">{item.title}</span>
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">{item.time}</span>
              </div>
              <p className="text-xs text-white/50">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
