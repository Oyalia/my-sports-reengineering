"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  Goal, Zap, TrendingUp, MessageCircle
} from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { getSocket } from "@/lib/socket";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import Link from "next/link";
import { useQuery } from '@tanstack/react-query';
import { getMatchById } from '@/actions/catalog';

// ─── Helpers ─────────────────────────────────────────────────────
function FormBadge({ char }: { char: string }) {
  const bg = char === "W" ? "bg-green-500" : char === "D" ? "bg-yellow-500" : "bg-red-600";
  const label = char === "W" ? "П" : char === "D" ? "Н" : "П";
  return <span className={`${bg} text-white text-[9px] font-black w-5 h-5 rounded-sm flex items-center justify-center`}>{label}</span>;
}

function StatBar({ label, home, away, homePercent = 50 }: { label: string; home: number | string; away: number | string; homePercent?: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-white min-w-[32px] text-left">{home}</span>
        <span className="text-white/40 text-[11px] flex-1 text-center">{label}</span>
        <span className="text-white min-w-[32px] text-right">{away}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden flex">
        <div className="bg-[#ee2e24] rounded-l-full transition-all duration-500" style={{ width: `${homePercent}%` }} />
        <div className="bg-blue-500 rounded-r-full flex-1" />
      </div>
    </div>
  );
}

function TimelineEventIcon({ type }: { type: string }) {
  if (type === "GOAL" || type === "PENALTY_SCORED") {
    return (
      <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4 text-white">
        <path fillRule="evenodd" d="M17 2.93a9.96 9.96 0 1 0-14.08 14.1A9.96 9.96 0 0 0 17 2.92Zm.41 2.77a8.5 8.5 0 0 1 1.1 3.43L16.66 8.1l.75-2.4Zm-1.37-1.8.37.4-1.11 3.57-1.33.4-3.32-2.41V4.5l3.16-2.2a8.6 8.6 0 0 1 2.22 1.6ZM9.96 1.4c.78-.01 1.55.1 2.3.3l-2.3 1.6-2.3-1.6c.75-.2 1.52-.31 2.3-.3ZM3.9 3.9a8.6 8.6 0 0 1 2.22-1.6l3.16 2.2v1.36l-3.32 2.4-1.32-.4L3.52 4.3l.37-.4ZM2.52 5.7l.75 2.4-1.85 1.03a8.5 8.5 0 0 1 1.1-3.43Zm1.37 10.35-.22-.23H5.7l.65 1.95a8.6 8.6 0 0 1-2.45-1.72Zm2.01-1.6H2.63A8.5 8.5 0 0 1 1.4 10.7l2.75-1.55 1.41.43 1.28 3.91-.95.95Zm6.05 3.89c-1.3.3-2.66.3-3.97 0l-1.01-3.02 1.1-1.1h3.79l1.1 1.1-1.01 3.02Zm-.07-5.44H8.05L6.86 9.25 9.96 7l3.1 2.25-1.18 3.65Zm4.15 3.15a8.6 8.6 0 0 1-2.45 1.72l.66-1.94h2.01l-.22.22Zm-2-1.6-.95-.95 1.27-3.91 1.41-.43 2.76 1.55a8.5 8.5 0 0 1-1.22 3.74h-3.27Z" />
      </svg>
    );
  }
  if (type === "OWN_GOAL") {
    return (
      <svg fill="#dc0000" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="M17 2.93a9.96 9.96 0 1 0-14.08 14.1A9.96 9.96 0 0 0 17 2.92Zm.41 2.77a8.5 8.5 0 0 1 1.1 3.43L16.66 8.1l.75-2.4Zm-1.37-1.8.37.4-1.11 3.57-1.33.4-3.32-2.41V4.5l3.16-2.2a8.6 8.6 0 0 1 2.22 1.6ZM9.96 1.4c.78-.01 1.55.1 2.3.3l-2.3 1.6-2.3-1.6c.75-.2 1.52-.31 2.3-.3ZM3.9 3.9a8.6 8.6 0 0 1 2.22-1.6l3.16 2.2v1.36l-3.32 2.4-1.32-.4L3.52 4.3l.37-.4ZM2.52 5.7l.75 2.4-1.85 1.03a8.5 8.5 0 0 1 1.1-3.43Zm1.37 10.35-.22-.23H5.7l.65 1.95a8.6 8.6 0 0 1-2.45-1.72Zm2.01-1.6H2.63A8.5 8.5 0 0 1 1.4 10.7l2.75-1.55 1.41.43 1.28 3.91-.95.95Zm6.05 3.89c-1.3.3-2.66.3-3.97 0l-1.01-3.02 1.1-1.1h3.79l1.1 1.1-1.01 3.02Zm-.07-5.44H8.05L6.86 9.25 9.96 7l3.1 2.25-1.18 3.65Zm4.15 3.15a8.6 8.6 0 0 1-2.45 1.72l.66-1.94h2.01l-.22.22Zm-2-1.6-.95-.95 1.27-3.91 1.41-.43 2.76 1.55a8.5 8.5 0 0 1-1.22 3.74h-3.27Z" />
      </svg>
    );
  }
  if (type === "YELLOW_CARD") {
    return <div className="w-2.5 h-3.5 bg-[#ffcd00] rounded-sm" />;
  }
  if (type === "RED_CARD") {
    return <div className="w-2.5 h-3.5 bg-[#dc0000] rounded-sm" />;
  }
  if (type === "SECOND_YELLOW") {
    return (
      <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="M5.97 0 3.5 2.47v15.06L5.97 20h8.16l2.47-2.47V2.47L14.13 0H5.97Z" fill="#ffcd00" />
        <path fillRule="evenodd" d="M5.97 0 3.5 2.47v15.06L16.6 2.47 14.13 0H5.97Z" fill="#dc0000" />
      </svg>
    );
  }
  if (type === "SUBSTITUTION") {
    return (
      <svg fill="none" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="m18.74 4.21-1.31 3.16a7.84 7.84 0 0 0-14.81-.18l1.28.46a6.47 6.47 0 0 1 12.28.3l-3.24-1.33-.52 1.26 5.36 2.22L20 4.74l-1.26-.53Z" fill="#dc0000" />
        <path fillRule="evenodd" d="M10 16.3a6.47 6.47 0 0 1-6.18-4.58l3.24 1.34.53-1.26-5.37-2.22-.32.77-.2.49-1.7 4.1 1.26.52 1.31-3.15a7.84 7.84 0 0 0 14.81.17l-1.28-.46a6.49 6.49 0 0 1-6.1 4.29Z" fill="#14dc4b" />
      </svg>
    );
  }
  return <span className="text-white/50">•</span>;
}

// ─── Tab Components ───────────────────────────────────────────────

function OverviewTab({ match }: { match: any }) {
  return (
    <div className="space-y-6">
      {/* Score Summary */}
      {match.status === "FINISHED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 text-center">
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Кінцевий результат</p>
          <div className="flex justify-center gap-6 items-center text-xl font-black text-white">
            <span>{match.homeTeam.name}</span>
            <span className="text-3xl text-[#ee2e24]">{match.homeScore} - {match.awayScore}</span>
            <span>{match.awayTeam.name}</span>
          </div>
        </div>
      )}

      {/* Events timeline */}
      {match.status !== "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest">Хронологія подій</h3>
          </div>
          {!match.events || match.events.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Подій ще немає</p>
          ) : (
            <div className="p-0">
              {[...match.events].sort((a, b) => b.minute - a.minute).map((ev: any, i: number) => {
                const isAway = ev.team === "AWAY";
                return (
                  <div key={ev.id} className="flex items-center gap-4 py-3 px-5 hover:bg-white/[0.02] transition-colors border-b border-white/[0.02] last:border-0">
                    {!isAway ? (
                      // HOME EVENT
                      <>
                        <div className="w-6 shrink-0 text-sm font-bold text-white/70">{ev.minute}'</div>
                        <div className="shrink-0 flex items-center justify-center">
                          <TimelineEventIcon type={ev.type} />
                        </div>
                        <div className="flex-1 flex flex-wrap items-center gap-x-2 text-sm">
                          {ev.type === "SUBSTITUTION" ? (
                            <>
                              <span className="font-bold text-white">{ev.player2Name || ev.playerName}</span>
                              {ev.player2Name && <span className="text-white/60">{ev.playerName}</span>}
                            </>
                          ) : (
                            <>
                              <span className="font-bold text-white">{ev.playerName}</span>
                              {ev.player2Name && <span className="text-white/40">({ev.player2Name})</span>}
                            </>
                          )}
                        </div>
                      </>
                    ) : (
                      // AWAY EVENT
                      <>
                        <div className="flex-1 flex flex-wrap items-center justify-end gap-x-2 text-sm text-right">
                          {ev.type === "SUBSTITUTION" ? (
                            <>
                              {ev.player2Name && <span className="text-white/60">{ev.playerName}</span>}
                              <span className="font-bold text-white">{ev.player2Name || ev.playerName}</span>
                            </>
                          ) : (
                            <>
                              {ev.player2Name && <span className="text-white/40">({ev.player2Name})</span>}
                              <span className="font-bold text-white">{ev.playerName}</span>
                            </>
                          )}
                        </div>
                        <div className="shrink-0 flex items-center justify-center">
                          <TimelineEventIcon type={ev.type} />
                        </div>
                        <div className="w-6 shrink-0 text-right text-sm font-bold text-white/70">{ev.minute}'</div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {match.status === "SCHEDULED" && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-10 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10">
            <span className="text-2xl">⏳</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Матч ще не розпочався</h3>
          <p className="text-white/40 text-sm max-w-sm">Слідкуйте за оновленнями. Хронологія подій та статистика з'являться після початку гри.</p>
        </div>
      )}

      {/* Match info */}
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Інформація про матч</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {match.venue     && <div><p className="text-white/40 text-xs mb-0.5">Стадіон</p><p className="text-white font-medium">{match.venue}</p></div>}
          {match.referee   && <div><p className="text-white/40 text-xs mb-0.5">Арбітр</p><p className="text-white font-medium">{match.referee}</p></div>}
          {match.attendance && <div><p className="text-white/40 text-xs mb-0.5">Глядачів</p><p className="text-white font-medium">{match.attendance.toLocaleString("uk-UA")}</p></div>}
          {match.round     && <div><p className="text-white/40 text-xs mb-0.5">Тур</p><p className="text-white font-medium">{match.round}</p></div>}
        </div>
      </div>
    </div>
  );
}

function StatsTab({ match }: { match: any }) {
  const [activeTab, setActiveTab] = useState<"Матч" | "1-й тайм" | "2-й тайм">("Матч");

  const pseudoRandom = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i);
      hash |= 0;
    }
    return () => {
      const t = hash += 0x6D2B79F5;
      let t1 = Math.imul(t ^ (t >>> 15), 1 | t);
      t1 = t1 + Math.imul(t1 ^ (t1 >>> 7), 61 | t1) ^ t1;
      return ((t1 ^ (t1 >>> 14)) >>> 0) / 4294967296;
    };
  };

  const generateStats = (tab: "Матч" | "1-й тайм" | "2-й тайм") => {
    const rng = pseudoRandom(match.id + tab);
    const getBase = (key: string, defaultHome: number, defaultAway: number) => {
      if (match.result?.extendedStats?.[key]) {
        return { h: match.result.extendedStats[key][0], a: match.result.extendedStats[key][1] };
      }
      return { h: defaultHome, a: defaultAway };
    };

    const multiplier = tab === "Матч" ? 1 : tab === "1-й тайм" ? 0.45 + rng() * 0.1 : 0.45 + rng() * 0.1;

    const hGoals = tab === "Матч" ? match.homeScore : Math.round(match.homeScore * multiplier);
    const aGoals = tab === "Матч" ? match.awayScore : Math.round(match.awayScore * multiplier);

    const basePossession = getBase('possession', 50, 50);
    const hPossession = tab === "Матч" ? basePossession.h : Math.min(100, Math.max(0, basePossession.h + Math.floor((rng() - 0.5) * 10)));
    const aPossession = 100 - hPossession;

    const baseShots = getBase('shots', 10, 10);
    const hShots = Math.max(hGoals, Math.floor(baseShots.h * multiplier) + Math.floor(rng() * 3));
    const aShots = Math.max(aGoals, Math.floor(baseShots.a * multiplier) + Math.floor(rng() * 3));

    const baseShotsOnTarget = getBase('shotsOnTarget', Math.floor(hShots * 0.4), Math.floor(aShots * 0.4));
    const hSoT = Math.max(hGoals, Math.min(hShots, Math.floor(baseShotsOnTarget.h * multiplier) + Math.floor(rng() * 2)));
    const aSoT = Math.max(aGoals, Math.min(aShots, Math.floor(baseShotsOnTarget.a * multiplier) + Math.floor(rng() * 2)));

    const hXg = (hGoals * 0.8 + hSoT * 0.15 + hShots * 0.05 + rng() * 0.5).toFixed(2);
    const aXg = (aGoals * 0.8 + aSoT * 0.15 + aShots * 0.05 + rng() * 0.5).toFixed(2);

    const hCorners = Math.floor(getBase('corners', 4, 4).h * multiplier) + Math.floor(rng() * 2);
    const aCorners = Math.floor(getBase('corners', 4, 4).a * multiplier) + Math.floor(rng() * 2);

    const baseFouls = getBase('fouls', 10, 10);
    const hFouls = Math.floor(baseFouls.h * multiplier) + Math.floor(rng() * 3);
    const aFouls = Math.floor(baseFouls.a * multiplier) + Math.floor(rng() * 3);

    const baseOffsides = getBase('offsides', 2, 2);
    const hOffsides = Math.floor(baseOffsides.h * multiplier) + Math.floor(rng() * 2);
    const aOffsides = Math.floor(baseOffsides.a * multiplier) + Math.floor(rng() * 2);

    const basePassAccuracy = getBase('passAccuracy', 80, 80);
    const hPassAcc = Math.min(98, Math.max(50, Math.floor(basePassAccuracy.h + (rng() - 0.5) * 5)));
    const aPassAcc = Math.min(98, Math.max(50, Math.floor(basePassAccuracy.a + (rng() - 0.5) * 5)));

    const hPassTotal = Math.floor((hPossession * 8) * multiplier);
    const aPassTotal = Math.floor((aPossession * 8) * multiplier);
    
    let hYellows = 0, aYellows = 0;
    if (tab === "Матч" && match.events) {
       hYellows = match.events.filter((e: any) => e.type === "YELLOW_CARD" && e.team === "HOME").length;
       aYellows = match.events.filter((e: any) => e.type === "YELLOW_CARD" && e.team === "AWAY").length;
    } else {
       hYellows = Math.floor((hFouls * 0.15) * multiplier + rng());
       aYellows = Math.floor((aFouls * 0.15) * multiplier + rng());
    }

    return [
      {
        title: "Головне",
        stats: [
          { label: "Очікувані голи (xG)", home: hXg, away: aXg, isPercent: false },
          { label: "Володіння м'ячем", home: hPossession, away: aPossession, isPercent: true },
          { label: "Удари", home: hShots, away: aShots, isPercent: false },
          { label: "Удари в площину", home: hSoT, away: aSoT, isPercent: false },
          { label: "Гольові нагоди", home: Math.max(0, hSoT - 1 + Math.floor(rng()*2)), away: Math.max(0, aSoT - 1 + Math.floor(rng()*2)), isPercent: false },
          { label: "Кутові удари", home: hCorners, away: aCorners, isPercent: false },
          { label: "Передачі", home: hPassAcc, away: aPassAcc, isPercent: true, homeSub: `(${Math.floor(hPassTotal*hPassAcc/100)}/${hPassTotal})`, awaySub: `(${Math.floor(aPassTotal*aPassAcc/100)}/${aPassTotal})` },
          { label: "Жовті картки", home: hYellows, away: aYellows, isPercent: false },
        ]
      },
      {
        title: "Удари",
        stats: [
          { label: "Очікувані голи (xG)", home: hXg, away: aXg, isPercent: false },
          { label: "xG серед ударів у площину (xGOT)", home: (Number(hXg) * 0.8 + rng()*0.3).toFixed(2), away: (Number(aXg) * 0.8 + rng()*0.3).toFixed(2), isPercent: false },
          { label: "Удари", home: hShots, away: aShots, isPercent: false },
          { label: "Удари в площину", home: hSoT, away: aSoT, isPercent: false },
          { label: "Удари повз ворота", home: Math.max(0, hShots - hSoT - Math.floor(rng()*2)), away: Math.max(0, aShots - aSoT - Math.floor(rng()*2)), isPercent: false },
          { label: "Заблоковані удари", home: Math.max(0, hShots - hSoT - Math.floor((hShots - hSoT)/2)), away: Math.max(0, aShots - aSoT - Math.floor((aShots - aSoT)/2)), isPercent: false },
          { label: "Удари з меж штрафного майданчика", home: Math.floor(hShots * 0.7), away: Math.floor(aShots * 0.7), isPercent: false },
          { label: "Удари з-за меж штрафного майданчика", home: hShots - Math.floor(hShots * 0.7), away: aShots - Math.floor(aShots * 0.7), isPercent: false },
        ]
      },
      {
        title: "Атака",
        stats: [
          { label: "Гольові нагоди", home: Math.max(0, hSoT - 1 + Math.floor(rng()*2)), away: Math.max(0, aSoT - 1 + Math.floor(rng()*2)), isPercent: false },
          { label: "Кутові удари", home: hCorners, away: aCorners, isPercent: false },
          { label: "Дотики в штрафн. майданчику суперника", home: Math.floor(hPossession * 0.6 * multiplier + rng()*5), away: Math.floor(aPossession * 0.6 * multiplier + rng()*5), isPercent: false },
          { label: "Офсайди", home: hOffsides, away: aOffsides, isPercent: false },
          { label: "Штрафні удари", home: aFouls, away: hFouls, isPercent: false },
        ]
      },
      {
        title: "Передачі",
        stats: [
          { label: "Передачі", home: hPassAcc, away: aPassAcc, isPercent: true, homeSub: `(${Math.floor(hPassTotal*hPassAcc/100)}/${hPassTotal})`, awaySub: `(${Math.floor(aPassTotal*aPassAcc/100)}/${aPassTotal})` },
          { label: "Довгі передачі", home: Math.floor(40 + rng()*20), away: Math.floor(40 + rng()*20), isPercent: true },
          { label: "Кроси", home: Math.floor(10 + rng()*30), away: Math.floor(10 + rng()*30), isPercent: true },
          { label: "Очікувані асисти (xA)", home: (Number(hXg) * 0.7).toFixed(2), away: (Number(aXg) * 0.7).toFixed(2), isPercent: false },
          { label: "Вкидання", home: Math.floor(15 * multiplier + rng()*5), away: Math.floor(15 * multiplier + rng()*5), isPercent: false },
        ]
      },
      {
        title: "Захист",
        stats: [
          { label: "Фоли", home: hFouls, away: aFouls, isPercent: false },
          { label: "Підкати", home: Math.floor(60 + rng()*30), away: Math.floor(60 + rng()*30), isPercent: true },
          { label: "Виграні двобої", home: Math.floor(30 * multiplier + rng()*10), away: Math.floor(30 * multiplier + rng()*10), isPercent: false },
          { label: "Вибивання", home: Math.floor(15 * multiplier + rng()*10), away: Math.floor(15 * multiplier + rng()*10), isPercent: false },
          { label: "Перехоплення", home: Math.floor(8 * multiplier + rng()*5), away: Math.floor(8 * multiplier + rng()*5), isPercent: false },
        ]
      },
      {
        title: "Воротарі",
        stats: [
          { label: "Сейви воротаря", home: Math.max(0, aSoT - aGoals), away: Math.max(0, hSoT - hGoals), isPercent: false },
        ]
      }
    ];
  };

  const categories = generateStats(activeTab);

  const renderStat = (stat: any) => {
    // If stats are 0, default to 50/50 visual representation to avoid dividing by 0
    const total = Math.abs(stat.home) + Math.abs(stat.away);
    const homePercent = total > 0 ? (Math.abs(stat.home) / total) * 100 : 50;

    return (
      <div key={stat.label} className="space-y-1.5 py-1.5 hover:bg-white/[0.02] px-2 rounded-lg transition-colors">
        <div className="flex items-center justify-between text-sm">
          <div className="flex gap-2 items-baseline min-w-[80px]">
            <span className="font-bold text-white">{stat.home}{stat.isPercent ? "%" : ""}</span>
            {stat.homeSub && <span className="text-[10px] text-white/40">{stat.homeSub}</span>}
          </div>
          <span className="text-white/60 text-[13px] flex-1 text-center font-medium leading-tight">{stat.label}</span>
          <div className="flex gap-2 items-baseline min-w-[80px] justify-end text-right">
            {stat.awaySub && <span className="text-[10px] text-white/40">{stat.awaySub}</span>}
            <span className="font-bold text-white">{stat.away}{stat.isPercent ? "%" : ""}</span>
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden flex mx-1">
          <div className="bg-[#ee2e24] rounded-l-full transition-all duration-500" style={{ width: `${homePercent}%` }} />
          <div className="bg-blue-500 rounded-r-full transition-all duration-500" style={{ width: `${100 - homePercent}%` }} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex justify-center border-b border-white/5 pb-2">
        <div className="flex bg-white/5 p-1 rounded-xl">
          {["Матч", "1-й тайм", "2-й тайм"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-colors",
                activeTab === tab ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/80"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-6 space-y-8">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6 sticky top-0 bg-[#001018]/80 backdrop-blur-md z-10 pt-2 -mx-2 px-2">
          <div className="flex items-center gap-3">
            {match.homeTeam.logo && <img src={match.homeTeam.logo} className="w-8 h-8 object-cover rounded-full bg-white/10 p-0.5" alt="" />}
            <span className="text-sm font-bold text-[#ee2e24]">{match.homeTeam.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-blue-400">{match.awayTeam.name}</span>
            {match.awayTeam.logo && <img src={match.awayTeam.logo} className="w-8 h-8 object-cover rounded-full bg-white/10 p-0.5" alt="" />}
          </div>
        </div>

        {categories.map(cat => (
          <div key={cat.title}>
            <h4 className="text-center text-white/30 text-[11px] font-black uppercase tracking-widest mb-4">
              {cat.title}
            </h4>
            <div className="space-y-1">
              {cat.stats.map(renderStat)}
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-white/5 to-transparent my-6" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TableTab({ match }: { match: any }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
      <div className="px-5 py-3 border-b border-white/5">
        <h3 className="text-sm font-bold text-white">
          {match.league.name} | {match.season?.name}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-white/30 uppercase tracking-wider border-b border-white/5">
              <th className="px-3 py-2 text-left w-8">#</th>
              <th className="px-3 py-2 text-left">Команда</th>
              <th className="px-2 py-2 text-center">І</th>
              <th className="px-2 py-2 text-center">П</th>
              <th className="px-2 py-2 text-center">Н</th>
              <th className="px-2 py-2 text-center">П</th>
              <th className="px-2 py-2 text-center">ГР</th>
              <th className="px-3 py-2 text-center font-bold text-white/60">О</th>
              <th className="px-3 py-2 text-left hidden sm:table-cell">Форма</th>
            </tr>
          </thead>
          <tbody>
            {match.standings.map((row: any) => {
              const isHighlighted = row.team.name === match.homeTeam.name || row.team.name === match.awayTeam.name;
              return (
                <tr key={row.id} className={cn(
                  "border-b border-white/[0.04] transition-colors",
                  isHighlighted ? "bg-[#ee2e24]/[0.07]" : "hover:bg-white/[0.02]"
                )}>
                  <td className="px-3 py-2.5 text-white/40 font-bold text-xs">{row.position}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn("font-semibold", isHighlighted ? "text-white" : "text-white/80")}>
                      {row.team.shortName || row.team.name}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.played}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.won}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.drawn}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.lost}</td>
                  <td className="px-2 py-2.5 text-center text-white/60">{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                  <td className="px-3 py-2.5 text-center font-black text-white">{row.points}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">
                    <div className="flex gap-0.5">
                      {(row.form || "").split("").map((c: string, j: number) => <FormBadge key={j} char={c} />)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function H2HTab({ match }: { match: any }) {
  const homeWins = match.h2h.filter((m: any) => m.homeTeamId === match.homeTeam.id ? m.homeScore > m.awayScore : m.awayScore > m.homeScore).length;
  const awayWins = match.h2h.filter((m: any) => m.homeTeamId === match.awayTeam.id ? m.homeScore > m.awayScore : m.awayScore > m.homeScore).length;
  const draws = match.h2h.length - homeWins - awayWins;

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-6 text-center">Особисті зустрічі H2H</h3>
        
        <div className="flex items-center justify-between mb-8 max-w-sm mx-auto">
          <div className="text-center flex-1">
            <p className="text-4xl font-black text-[#ee2e24]">{homeWins}</p>
            <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">{match.homeTeam.shortName || match.homeTeam.name}</p>
          </div>
          <div className="text-center w-16">
            <p className="text-2xl font-black text-white/30">{draws}</p>
            <p className="text-[10px] uppercase font-bold text-white/20 mt-1">Нічиї</p>
          </div>
          <div className="text-center flex-1">
            <p className="text-4xl font-black text-blue-500">{awayWins}</p>
            <p className="text-[10px] uppercase font-bold text-white/40 mt-1 truncate">{match.awayTeam.shortName || match.awayTeam.name}</p>
          </div>
        </div>

        <div className="space-y-0">
          {match.h2h.map((m: any) => {
            const isHome = m.homeTeamId === match.homeTeam.id;
            const homeWon = m.homeScore > m.awayScore;
            const awayWon = m.awayScore > m.homeScore;
            return (
              <a key={m.id} href={`/matches/${m.slug || m.id}`} className="group flex items-center gap-3 py-3 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] -mx-5 px-5 transition-colors no-underline">
                <span className="text-white/30 text-xs w-16 shrink-0 tabular-nums">
                  {new Date(m.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit" })}
                </span>
                
                <div className="flex-1 flex items-center justify-end gap-2">
                  <span className={cn("truncate text-sm font-semibold transition-colors", homeWon ? "text-white" : "text-white/60 group-hover:text-white/80")}>
                    {m.homeTeam.name}
                  </span>
                </div>

                <div className="px-2 py-0.5 rounded bg-white/5 border border-white/10 shrink-0 min-w-[48px] text-center">
                  <span className="font-black text-white tabular-nums text-sm">
                    {m.homeScore} - {m.awayScore}
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-start gap-2">
                  <span className={cn("truncate text-sm font-semibold transition-colors", awayWon ? "text-white" : "text-white/60 group-hover:text-white/80")}>
                    {m.awayTeam.name}
                  </span>
                </div>
              </a>
            );
          })}
          {match.h2h.length === 0 && <p className="text-center text-white/30 text-sm py-8">Немає історії зустрічей</p>}
        </div>
      </div>
    </div>
  );
}

function LineupsTab({ match }: { match: any }) {
  if (!match.homeTeam.players?.length || !match.awayTeam.players?.length) {
    return <p className="text-white/30 text-sm text-center py-4">Склади команд недоступні</p>;
  }

  const getStarters = (players: any[]) => {
    const gks = players.filter(p => p.position === 'GOALKEEPER');
    const defs = players.filter(p => p.position === 'DEFENDER');
    const mids = players.filter(p => p.position === 'MIDFIELDER');
    const fwds = players.filter(p => p.position === 'FORWARD');
    const others = players.filter(p => !['GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD'].includes(p.position));

    const starters: any[] = [];
    const subs: any[] = [];

    const take = (arr: any[], count: number) => {
      starters.push(...arr.slice(0, count));
      subs.push(...arr.slice(count));
    };

    take(gks, 1);
    take(defs, 4);
    take(mids, 3);
    take(fwds, 3);
    subs.push(...others);

    // Fill to 11 if needed
    while(starters.length < 11 && subs.length > 0) {
      starters.push(subs.shift());
    }

    return { 
      starters, 
      subs, 
      formation: `${starters.filter(p => p.position === 'DEFENDER').length}-${starters.filter(p => p.position === 'MIDFIELDER').length}-${starters.filter(p => p.position === 'FORWARD').length}`,
      lines: [
        starters.filter(p => p.position === 'GOALKEEPER'),
        starters.filter(p => p.position === 'DEFENDER'),
        starters.filter(p => p.position === 'MIDFIELDER'),
        starters.filter(p => p.position === 'FORWARD'),
      ].filter(line => line.length > 0)
    };
  };

  const isScheduled = match.status === "SCHEDULED";
  
  const home = getStarters(match.homeTeam.players);
  const away = getStarters(match.awayTeam.players);

  const getPlayerEventIcons = (playerName: string) => {
    if (!match.events) return null;
    const goals = match.events.filter((e: any) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.playerName === playerName).length;
    const yellows = match.events.filter((e: any) => e.type === "YELLOW_CARD" && e.playerName === playerName).length;
    const reds = match.events.filter((e: any) => e.type === "RED_CARD" && e.playerName === playerName).length;
    
    // playerName is leaving (↓), player2Name is entering (↑)
    const subOut = match.events.some((e: any) => e.type === "SUBSTITUTION" && e.playerName === playerName);
    const subIn = match.events.some((e: any) => e.type === "SUBSTITUTION" && e.player2Name === playerName);

    if (goals === 0 && yellows === 0 && reds === 0 && !subIn && !subOut) return null;

    return (
      <div className="flex items-center gap-0.5">
        {subIn && <span title="Вийшов на заміну" className="text-[#10b981] text-[10px] font-black mr-0.5">↑</span>}
        {subOut && <span title="Пішов на заміну" className="text-red-400 text-[10px] font-black mr-0.5">↓</span>}
        {Array.from({ length: goals }).map((_, i) => <span key={`g-${i}`} title="Гол" className="text-[10px]">⚽</span>)}
        {Array.from({ length: yellows }).map((_, i) => <span key={`y-${i}`} title="Жовта картка" className="w-1.5 h-2 bg-yellow-400 rounded-[1px] inline-block shadow-[0_0_2px_rgba(250,204,21,0.5)]" />)}
        {Array.from({ length: reds }).map((_, i) => <span key={`r-${i}`} title="Червона картка" className="w-1.5 h-2 bg-red-600 rounded-[1px] inline-block shadow-[0_0_2px_rgba(220,38,38,0.5)]" />)}
      </div>
    );
  };

  const getMatchRating = (pName: string, pId: string) => {
    if (match.status === "SCHEDULED") return null;
    const seed = pId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    let rating = 6.0 + (seed % 15) / 10;
    
    if (match.events) {
      const goals = match.events.filter((e: any) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.playerName === pName).length;
      const assists = match.events.filter((e: any) => (e.type === "GOAL" || e.type === "PENALTY_SCORED") && e.player2Name === pName).length;
      const yellows = match.events.filter((e: any) => e.type === "YELLOW_CARD" && e.playerName === pName).length;
      const reds = match.events.filter((e: any) => e.type === "RED_CARD" && e.playerName === pName).length;
      
      rating += goals * 0.8;
      rating += assists * 0.5;
      rating -= yellows * 0.3;
      rating -= reds * 1.5;
    }
    
    rating = Math.max(4.0, Math.min(10.0, rating));
    
    // Color coding
    let colorClass = "bg-white/10 text-white/60";
    if (rating >= 8.5) colorClass = "bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/30";
    else if (rating >= 7.5) colorClass = "bg-[#3b82f6]/20 text-[#3b82f6] border border-[#3b82f6]/30";
    else if (rating >= 6.5) colorClass = "bg-white/10 text-white border border-white/10";
    else if (rating < 5.5) colorClass = "bg-[#ee2e24]/20 text-[#ee2e24] border border-[#ee2e24]/30";

    return (
      <div className={cn("px-1.5 py-0.5 rounded text-[10px] font-black shrink-0", colorClass)}>
        {rating.toFixed(1)}
      </div>
    );
  };

  const renderPlayerList = (players: any[], isAway: boolean) => (
    <div className="space-y-1">
      {players.map((p: any) => (
        <a key={p.id} href={`/catalog/teams/${isAway ? (match.awayTeam.slug || match.awayTeam.id) : (match.homeTeam.slug || match.homeTeam.id)}/players/${p.slug || p.id}`} className={cn("flex items-center gap-3 py-1.5 px-2 hover:bg-white/5 rounded-lg no-underline transition-colors", isAway && "flex-row-reverse text-right")}>
          <span className="w-6 text-center text-xs font-black text-white/30">{p.shirtNumber}</span>
          <div className="w-8 h-8 rounded-full bg-white/10 shrink-0 overflow-hidden">
            <PlayerAvatar
              src={p.image}
              alt={p.name}
              seed={p.id}
              className="w-full h-full object-cover"
              iconClassName="w-4 h-4"
            />
          </div>
          <div className={cn("flex-1", isAway && "text-right")}>
            <div className={cn("flex items-center gap-1.5", isAway && "justify-end")}>
              {!isAway && getMatchRating(p.name, p.id)}
              {!isAway && getPlayerEventIcons(p.name)}
              <p className="text-sm font-bold text-white">{p.name}</p>
              {isAway && getPlayerEventIcons(p.name)}
              {isAway && getMatchRating(p.name, p.id)}
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">{p.position}</p>
          </div>
        </a>
      ))}
    </div>
  );

  const renderPitchPlayer = (p: any, color: string, isAway: boolean) => (
    <a href={`/catalog/teams/${isAway ? (match.awayTeam.slug || match.awayTeam.id) : (match.homeTeam.slug || match.homeTeam.id)}/players/${p.slug || p.id}`} title={p.name} className="flex flex-col items-center group no-underline relative z-10 w-12 hover:scale-110 transition-transform">
      <div className="relative">
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-white/20 shadow-lg" style={{ backgroundColor: color }}>
          {p.shirtNumber}
        </div>
        <div className="absolute top-0 -right-6 pointer-events-none drop-shadow-md">
          {getPlayerEventIcons(p.name)}
        </div>
      </div>
      <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded mt-1 truncate max-w-[48px]">{p.name.split(' ').pop()}</span>
    </a>
  );

  return (
    <div className="space-y-6">
      {/* Formation Graphics */}
      <div className="glass-card rounded-2xl border border-white/5 bg-[#1b5e20] p-4 relative overflow-hidden h-[600px] sm:h-[700px] flex flex-col justify-between">
        {/* Pitch lines */}
        <div className="absolute inset-4 border-2 border-white/30" />
        <div className="absolute top-1/2 left-4 right-4 h-px bg-white/30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-white/30 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/50 rounded-full" />
        
        {/* Penalty areas */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-t-0 border-white/30" />
        <div className="absolute top-28 left-1/2 -translate-x-1/2 w-16 h-8 border-2 border-t-0 border-white/30 rounded-b-full" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-1/2 h-24 border-2 border-b-0 border-white/30" />
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-16 h-8 border-2 border-b-0 border-white/30 rounded-t-full" />

        {/* Away Team (Top) */}
        <div className="h-1/2 flex flex-col justify-between pt-8 pb-4 relative z-10">
          {away.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p: any) => renderPitchPlayer(p, "#3b82f6", true))}
            </div>
          ))}
          <div className="absolute top-2 left-2 text-white/50 font-black text-xl opacity-40">{away.formation}</div>
        </div>

        {/* Home Team (Bottom) */}
        <div className="h-1/2 flex flex-col-reverse justify-between pb-8 pt-4 relative z-10">
          {home.lines.map((line, i) => (
            <div key={i} className="flex justify-evenly w-full px-4">
              {line.map((p: any) => renderPitchPlayer(p, "#ee2e24", false))}
            </div>
          ))}
          <div className="absolute bottom-2 left-2 text-white/50 font-black text-xl opacity-40">{home.formation}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Home */}
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 bg-white/10 rounded-full overflow-hidden shrink-0">
               {match.homeTeam.logo ? <img src={match.homeTeam.logo} alt="" className="w-full h-full object-cover"/> : null}
            </div>
            <h3 className="text-sm font-bold text-white">{match.homeTeam.name}</h3>
          </div>
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3 border-b border-white/5 pb-2">
            {isScheduled ? "Ймовірний склад" : "Стартовий склад"}
          </h4>
          {renderPlayerList(home.starters, false)}
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mt-6 mb-3 border-b border-white/5 pb-2">
            {isScheduled ? "Ймовірні запасні" : "Запасні"}
          </h4>
          {renderPlayerList(home.subs, false)}
        </div>

        {/* Away */}
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-end gap-3 mb-4">
            <h3 className="text-sm font-bold text-white">{match.awayTeam.name}</h3>
            <div className="w-6 h-6 bg-white/10 rounded-full overflow-hidden shrink-0">
               {match.awayTeam.logo ? <img src={match.awayTeam.logo} alt="" className="w-full h-full object-cover"/> : null}
            </div>
          </div>
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3 border-b border-white/5 pb-2 text-right">
            {isScheduled ? "Ймовірний склад" : "Стартовий склад"}
          </h4>
          {renderPlayerList(away.starters, true)}
          <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mt-6 mb-3 border-b border-white/5 pb-2 text-right">
            {isScheduled ? "Ймовірні запасні" : "Запасні"}
          </h4>
          {renderPlayerList(away.subs, true)}
        </div>
      </div>
    </div>
  );
}

function NewsTab({ match }: { match: any }) {
  // Mock news since we don't store it in DB for matches yet
  const news = [
    { id: 1, title: `Тренер ${match.homeTeam.name} прокоментував підготовку до матчу`, time: "2 години тому", source: "Sport.ua" },
    { id: 2, title: `Ключовий гравець ${match.awayTeam.name} може пропустити гру через травму`, time: "5 годин тому", source: "Football.ua" },
    { id: 3, title: `Історія протистоянь: хто вийде переможцем?`, time: "1 день тому", source: "MySports" },
  ];

  return (
    <div className="space-y-4">
      {news.map(n => (
        <a key={n.id} href="#" className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 block hover:bg-white/[0.04] transition-colors no-underline group">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#ee2e24]">{n.source}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="text-xs text-white/40">{n.time}</span>
          </div>
          <h3 className="text-white font-bold text-base group-hover:text-[#ee2e24] transition-colors">{n.title}</h3>
        </a>
      ))}
    </div>
  );
}

function PredictionTab({ match }: { match: any }) {
  const [userPick, setUserPick] = useState<"home" | "draw" | "away" | null>(null);
  const [voted, setVoted] = useState(false);

  const isFinished = match.status === "FINISHED";

  const handleVote = (pick: "home" | "draw" | "away", pickLabel: string) => {
    setUserPick(pick);
    setVoted(true);
    
    // Save to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem("userPredictions") || "[]");
      existing.unshift({
        matchId: match.id,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        pick,
        pickLabel,
        timestamp: Date.now()
      });
      localStorage.setItem("userPredictions", JSON.stringify(existing.slice(0, 10)));
    } catch(e) {}
  };

  // Generate deterministic prediction based on standings diff
  const homeStanding = match.standings.find((s: any) => s.team.name === match.homeTeam.name);
  const awayStanding = match.standings.find((s: any) => s.team.name === match.awayTeam.name);
  
  let homeChance = 38, drawChance = 30, awayChance = 32;
  let domLabel = "Рівні суперники";
  let domTeam = "equal";
  
  if (isFinished) {
    const homeWon = match.homeScore > match.awayScore;
    const awayWon = match.awayScore > match.homeScore;
    
    if (homeWon) {
      homeChance = 78; drawChance = 15; awayChance = 7;
      domLabel = `Фактичний переможець: ${match.homeTeam.name}`;
      domTeam = "home";
    } else if (awayWon) {
      homeChance = 9; drawChance = 21; awayChance = 70;
      domLabel = `Фактичний переможець: ${match.awayTeam.name}`;
      domTeam = "away";
    } else {
      homeChance = 25; drawChance = 55; awayChance = 20;
      domLabel = `Матч завершився внічию`;
      domTeam = "equal";
    }
  } else if (homeStanding && awayStanding) {
    const diff = awayStanding.position - homeStanding.position; // positive means home is better
    if (diff > 5) { homeChance = 65; drawChance = 20; awayChance = 15; domLabel = `Домінант: ${match.homeTeam.name}`; domTeam = "home"; }
    else if (diff < -5) { homeChance = 15; drawChance = 20; awayChance = 65; domLabel = `Домінант: ${match.awayTeam.name}`; domTeam = "away"; }
    else if (diff > 0) { homeChance = 45; drawChance = 30; awayChance = 25; domLabel = `Незначна перевага: ${match.homeTeam.name}`; domTeam = "home"; }
    else { homeChance = 25; drawChance = 30; awayChance = 45; domLabel = `Незначна перевага: ${match.awayTeam.name}`; domTeam = "away"; }
  }

  const options = [
    { id: "home" as const, label: match.homeTeam.name, shortLabel: match.homeTeam.shortName || match.homeTeam.name, chance: homeChance, color: "bg-[#ee2e24]" },
    { id: "draw" as const, label: "Нічия", shortLabel: "Нічия", chance: drawChance, color: "bg-yellow-500" },
    { id: "away" as const, label: match.awayTeam.name, shortLabel: match.awayTeam.shortName || match.awayTeam.name, chance: awayChance, color: "bg-blue-500" },
  ];

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
          <h3 className="text-sm font-bold text-white">Шанс на перемогу</h3>
        </div>

        <div className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5",
          domTeam === "equal" ? "bg-yellow-500/10 text-yellow-400" :
          domTeam === "home" ? "bg-[#ee2e24]/10 text-[#ee2e24]" : "bg-blue-500/10 text-blue-400"
        )}>
          <Zap className="h-3 w-3" />
          {domLabel}
        </div>

        <div className="space-y-3 mb-5">
          {options.map(opt => (
            <div key={opt.id} className="flex items-center gap-3">
              <span className="text-xs text-white/60 font-medium w-24 truncate">{opt.shortLabel}</span>
              <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                <div className={`${opt.color} h-full rounded-full transition-all duration-700`} style={{ width: `${opt.chance}%` }} />
              </div>
              <span className="text-sm font-black text-white w-10 text-right">{opt.chance}%</span>
            </div>
          ))}
        </div>
      </div>

      {!isFinished && (
        <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="h-4 w-4 text-[#ee2e24]" />
            <h3 className="text-sm font-bold text-white">Твій прогноз</h3>
          </div>
          <p className="text-xs text-white/50 mb-4">Хто виграє цей матч на твою думку?</p>

          {!voted ? (
            <div className="grid grid-cols-3 gap-2">
              {options.map(opt => (
                <button key={opt.id} onClick={() => handleVote(opt.id, opt.label)}
                  className={cn(
                    "py-3 px-2 rounded-xl border text-xs font-bold text-center transition-all hover:scale-105",
                    opt.id === "home" ? "border-[#ee2e24]/30 hover:bg-[#ee2e24]/10 hover:border-[#ee2e24] text-white/80" :
                    opt.id === "draw" ? "border-yellow-500/30 hover:bg-yellow-500/10 hover:border-yellow-500 text-white/80" :
                    "border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-500 text-white/80"
                  )}>
                  <p className="truncate">{opt.shortLabel}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{opt.chance}%</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="text-white font-bold">
                Твій вибір: {options.find(o => o.id === userPick)?.label}
              </p>
              <p className="text-white/40 text-xs mt-1">Дякуємо за прогноз!</p>
              <button onClick={() => { setVoted(false); setUserPick(null); }}
                className="mt-3 text-xs text-white/30 hover:text-white/60 transition-colors underline">
                Змінити прогноз
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const TABS = [
  { id: "overview",    label: "Огляд"      },
  { id: "lineups",     label: "Склади"     },
  { id: "stats",       label: "Статистика" },
  { id: "table",       label: "Таблиця"    },
  { id: "h2h",         label: "H2H"        },
  { id: "prediction",  label: "Коефіцієнти"},
  { id: "news",        label: "Новини"     },
];

function EventBadge({ event }: { event: any }) {
  if (!event) return null;
  const isGoal = event.type === "GOAL" || event.type === "PENALTY_SCORED";
  const isYellow = event.type === "YELLOW_CARD";
  const isRed = event.type === "RED_CARD";
  const isSub = event.type === "SUBSTITUTION";

  return (
    <div className="flex flex-col items-center justify-center animate-in zoom-in-50 slide-in-from-bottom-4 fade-in duration-300 drop-shadow-2xl">
      {isGoal && (
        <div className="flex items-center gap-1.5 bg-[#10b981] text-white px-3 py-1.5 rounded-full border border-white/20 shadow-[0_0_20px_#10b981]">
          <span className="animate-bounce text-sm">⚽</span>
          <span className="font-black text-[11px] uppercase tracking-wider">Гол!</span>
        </div>
      )}
      {isYellow && (
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
          <div className="w-3 h-4 bg-yellow-400 rounded-sm shadow-[0_0_10px_#facc15] -rotate-12" />
          <span className="font-bold text-[11px] text-white">Жовта</span>
        </div>
      )}
      {isRed && (
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
          <div className="w-3 h-4 bg-red-600 rounded-sm shadow-[0_0_10px_#dc2626] -rotate-12" />
          <span className="font-bold text-[11px] text-white">Червона</span>
        </div>
      )}
      {isSub && (
        <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
          <span className="animate-[spin_3s_linear_infinite] text-xs">🔄</span>
          <span className="font-bold text-[11px] text-white">Заміна</span>
        </div>
      )}
      <div className="mt-1.5 text-[10px] font-bold text-white bg-black/70 px-2 py-0.5 rounded-md truncate max-w-[100px] border border-white/10 backdrop-blur-sm">
        {isSub ? (event.player2Name ? `↑ ${event.player2Name}` : event.playerName) : event.playerName}
      </div>
    </div>
  );
}

export function MatchDetailClient({ matchId }: { matchId: string }) {
  const { data: serverMatch } = useQuery({
    queryKey: ['match', matchId],
    queryFn: async () => {
      const res = await getMatchById(matchId);
      if (!res.success) throw new Error("Match not found");
      return res.data;
    },
    refetchInterval: 30000,
  });

  const [activeTab, setActiveTab] = useState("overview");
  const [match, setMatch] = useState(serverMatch);
  
  useEffect(() => {
    if (serverMatch) {
      setMatch(serverMatch);
    }
  }, [serverMatch]);

  const [scoreChanged, setScoreChanged] = useState<"HOME" | "AWAY" | null>(null);
  const [flashEvent, setFlashEvent] = useState<any | null>(null);
  
  // DEBUG: Trigger random animations every 30 seconds
  useEffect(() => {
    if (serverMatch?.status === "FINISHED" || serverMatch?.status === "SCHEDULED") return;
    
    const interval = setInterval(() => {
      setMatch((prev: any) => {
        if (prev.status === "FINISHED" || prev.status === "SCHEDULED") return prev;

        const types = ["GOAL", "YELLOW_CARD", "RED_CARD", "SUBSTITUTION"];
        const randomType = types[Math.floor(Math.random() * types.length)];
        const teamId = Math.random() > 0.5 ? "HOME" : "AWAY";
        
        const teamPlayers = teamId === "HOME" ? prev.homeTeam.players : prev.awayTeam.players;
        const randomPlayer = teamPlayers && teamPlayers.length > 0 
          ? teamPlayers[Math.floor(Math.random() * teamPlayers.length)]
          : { name: "Гравець" };
          
        const randomPlayer2 = teamPlayers && teamPlayers.length > 0 
          ? teamPlayers[Math.floor(Math.random() * teamPlayers.length)]
          : { name: "Заміна" };

        const event = {
          id: `mock-${Date.now()}`,
          matchId: prev.id,
          type: randomType,
          team: teamId,
          playerName: randomPlayer.name,
          player2Name: randomType === "SUBSTITUTION" || randomType === "GOAL" ? randomPlayer2.name : undefined,
          minute: prev.minute || 1,
        };

        setFlashEvent(event);
        setTimeout(() => setFlashEvent(null), 4000);
        
        const newMatch = { ...prev };
        newMatch.events = [event, ...(newMatch.events || [])];
        
        if (event.type === "GOAL") {
          if (event.team === "HOME") {
            newMatch.homeScore = (newMatch.homeScore || 0) + 1;
            setScoreChanged("HOME");
          } else {
            newMatch.awayScore = (newMatch.awayScore || 0) + 1;
            setScoreChanged("AWAY");
          }
          setTimeout(() => setScoreChanged(null), 2000);
        }
        
        return newMatch;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [serverMatch?.status]);

  useEffect(() => {
    // Only connect if the match is live or scheduled
    if (match && match.status !== "FINISHED") {
      const socket = getSocket();
      socket.connect();
      
      socket.emit('join-match', match.id);
      
      socket.on('live-event', (event: any) => {
        setMatch((prev: any) => {
          if (!prev) return prev;
          const newMatch = { ...prev };
          if (!newMatch.events) newMatch.events = [];
          
          // Avoid duplicates
          if (!newMatch.events.some((e: any) => e.id === event.id)) {
            newMatch.events = [event, ...newMatch.events];
            
            setFlashEvent(event);
            setTimeout(() => setFlashEvent(null), 4000);
            
            // Update score if it's a goal
            if (event.type === "GOAL" || event.type === "PENALTY_SCORED") {
              if (event.team === "HOME") {
                newMatch.homeScore = event.homeScore ?? (newMatch.homeScore || 0) + 1;
                setScoreChanged("HOME");
              } else {
                newMatch.awayScore = event.awayScore ?? (newMatch.awayScore || 0) + 1;
                setScoreChanged("AWAY");
              }
              
              // Reset animation after 2 seconds
              setTimeout(() => setScoreChanged(null), 2000);
            }
          }
          return newMatch;
        });
      });

      socket.on('time-update', (data: { matchId: string, minute: number }) => {
        if (match && data.matchId === match.id) {
          setMatch((prev: any) => prev ? ({ ...prev, minute: data.minute }) : prev);
        }
      });

      socket.on('match-finished', (data: { matchId: string }) => {
        if (match && data.matchId === match.id) {
          setMatch((prev: any) => prev ? ({ ...prev, status: 'FINISHED', minute: 90 }) : prev);
        }
      });
      
      return () => {
        if (match) socket.emit('leave-match', match.id);
        socket.off('live-event');
        socket.off('time-update');
        socket.off('match-finished');
      };
    }
  }, [match?.id, match?.status]);

  if (!match) return null;

  const isLive = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";

  return (
    <>
      {/* ─── Match Header (Animated Live Tracker) ─── */}
      <div className="relative overflow-hidden pt-8 pb-10 px-4">
        {/* Background gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#001e28] to-[#00131b] z-0" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent z-0 opacity-50" />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          {/* League + date */}
          <div className="flex items-center justify-center gap-2 mb-8 text-xs text-white/50 bg-white/5 w-fit mx-auto px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md shadow-lg">
            {match.league.country && <Twemoji emoji={getCountryEmoji(match.league.country)} className="w-3.5 h-3.5" />}
            <span className="font-bold tracking-wide uppercase">{match.league.name}</span>
            {match.round && <><span>·</span><span className="text-white/40">{match.round}</span></>}
          </div>

          {/* Teams + score */}
          <div className="flex items-center justify-between gap-6 md:gap-12 relative z-10 max-w-3xl mx-auto">
            {/* Home */}
            <div className="flex-1 text-center space-y-4 relative">
              <Link href={`/catalog/teams/${match.homeTeam.slug || match.homeTeam.id}`} className={cn(
                "block w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-all duration-500 no-underline",
                flashEvent?.team === "HOME" && flashEvent.type === "GOAL" ? "scale-125 border-[#10b981] shadow-[0_0_40px_#10b981]" :
                flashEvent?.team === "HOME" && flashEvent.type === "YELLOW_CARD" ? "scale-110 border-yellow-400 shadow-[0_0_30px_#facc15]" :
                flashEvent?.team === "HOME" && flashEvent.type === "RED_CARD" ? "scale-110 border-red-600 shadow-[0_0_30px_#dc2626]" :
                flashEvent?.team === "HOME" && flashEvent.type === "SUBSTITUTION" ? "scale-110 border-[#3b82f6] shadow-[0_0_30px_#3b82f6]" :
                "hover:scale-110 hover:border-white/30"
              )}>
                {match.homeTeam.logo ? (
                  <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-full h-full object-contain drop-shadow-lg" />
                ) : (
                  match.homeTeam.name.charAt(0)
                )}
              </Link>
              <Link href={`/catalog/teams/${match.homeTeam.slug || match.homeTeam.id}`} className="block text-base md:text-xl font-black text-white leading-tight tracking-wide hover:text-[#ee2e24] transition-colors no-underline">
                {match.homeTeam.name}
              </Link>
              
              {/* Home Event Animation */}
              {flashEvent?.team === "HOME" && (
                <div className="absolute top-0 md:top-4 right-0 md:-right-8 z-50 pointer-events-none">
                  <EventBadge event={flashEvent} />
                </div>
              )}
            </div>

            {/* Score / Time */}
            <div className="flex flex-col items-center justify-center shrink-0 min-w-[120px]">
              {isLive ? (
                <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                  <div className="flex items-center gap-2 mb-2 px-3 py-1 bg-[#ee2e24]/10 rounded-full border border-[#ee2e24]/20">
                    <span className="w-2 h-2 rounded-full bg-[#ee2e24] animate-pulse shadow-[0_0_8px_#ee2e24]" />
                    <span className="text-[#ee2e24] text-xs font-black tracking-widest">{match.minute ? `${match.minute}′ LIVE` : 'LIVE'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg transition-transform duration-500",
                      scoreChanged === "HOME" ? "text-[#ee2e24] scale-150 animate-bounce" : ""
                    )}>{match.homeScore ?? 0}</span>
                    <span className="text-white/30 text-5xl md:text-6xl mx-1 font-black">:</span>
                    <span className={cn(
                      "text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg transition-transform duration-500",
                      scoreChanged === "AWAY" ? "text-blue-500 scale-150 animate-bounce" : ""
                    )}>{match.awayScore ?? 0}</span>
                  </div>
                </div>
              ) : isFinished ? (
                <div className="flex flex-col items-center bg-black/30 px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest font-black mb-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">Завершено</span>
                  <p className="text-5xl md:text-6xl font-black text-white tabular-nums drop-shadow-lg">
                    {match.homeScore}<span className="text-white/30 mx-2">-</span>{match.awayScore}
                  </p>
                </div>
              ) : (
                <div className="text-center bg-black/30 px-6 py-5 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
                  <p className="text-xl font-black text-white/40 mb-2 uppercase tracking-widest">vs</p>
                  <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                    <p className="text-lg text-white font-bold tabular-nums">
                      {new Date(match.startTime).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="text-xs text-white/40 font-bold mt-1 tabular-nums">
                      {new Date(match.startTime).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit" })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Away */}
            <div className="flex-1 text-center space-y-4 relative">
              <Link href={`/catalog/teams/${match.awayTeam.slug || match.awayTeam.id}`} className={cn(
                "block w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 flex items-center justify-center text-3xl font-black text-white mx-auto overflow-hidden border-2 border-white/10 shadow-2xl p-2 md:p-3 transition-all duration-500 no-underline",
                flashEvent?.team === "AWAY" && flashEvent.type === "GOAL" ? "scale-125 border-[#10b981] shadow-[0_0_40px_#10b981]" :
                flashEvent?.team === "AWAY" && flashEvent.type === "YELLOW_CARD" ? "scale-110 border-yellow-400 shadow-[0_0_30px_#facc15]" :
                flashEvent?.team === "AWAY" && flashEvent.type === "RED_CARD" ? "scale-110 border-red-600 shadow-[0_0_30px_#dc2626]" :
                flashEvent?.team === "AWAY" && flashEvent.type === "SUBSTITUTION" ? "scale-110 border-[#3b82f6] shadow-[0_0_30px_#3b82f6]" :
                "hover:scale-110 hover:border-white/30"
              )}>
                {match.awayTeam.logo ? (
                  <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-full h-full object-contain drop-shadow-lg" />
                ) : (
                  match.awayTeam.name.charAt(0)
                )}
              </Link>
              <Link href={`/catalog/teams/${match.awayTeam.slug || match.awayTeam.id}`} className="block text-base md:text-xl font-black text-white leading-tight tracking-wide hover:text-blue-400 transition-colors no-underline">
                {match.awayTeam.name}
              </Link>

              {/* Away Event Animation */}
              {flashEvent?.team === "AWAY" && (
                <div className="absolute top-0 md:top-4 left-0 md:-left-8 z-50 pointer-events-none">
                  <EventBadge event={flashEvent} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Tab bar */}
      <div className="sticky top-[57px] z-20 bg-[#001018] border-b border-white/[0.06]">
        <div className="flex overflow-x-auto scrollbar-none max-w-3xl mx-auto px-4">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all shrink-0",
                activeTab === tab.id
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-white/40 border-transparent hover:text-white/70 hover:border-white/10"
              )}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 py-6 max-w-3xl mx-auto">
        {activeTab === "overview"   && <OverviewTab   match={match} />}
        {activeTab === "lineups"    && <LineupsTab    match={match} />}
        {activeTab === "stats"      && <StatsTab      match={match} />}
        {activeTab === "table"      && <TableTab      match={match} />}
        {activeTab === "h2h"        && <H2HTab        match={match} />}
        {activeTab === "prediction" && <PredictionTab match={match} />}
        {activeTab === "news"       && <NewsTab       match={match} />}
      </div>
    </>
  );
}
