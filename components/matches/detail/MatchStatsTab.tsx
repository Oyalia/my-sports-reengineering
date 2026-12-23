"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SportImage } from "@/components/catalog/SportImage";
import { calculateStatHomePercent } from "@/lib/domain/match";
import type { MatchDetailData } from "./types";

type StatsPeriod = "Матч" | "1-й тайм" | "2-й тайм";

interface StatRow {
  label: string;
  home: number | string;
  away: number | string;
  isPercent: boolean;
  homeSub?: string;
  awaySub?: string;
}

interface StatCategory {
  title: string;
  stats: StatRow[];
}

const PERIODS: readonly StatsPeriod[] = ["Матч", "1-й тайм", "2-й тайм"];

function createSeededRng(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return () => {
    const t = (hash += 0x6d2b79f5);
    let t1 = Math.imul(t ^ (t >>> 15), 1 | t);
    t1 = (t1 + Math.imul(t1 ^ (t1 >>> 7), 61 | t1)) ^ t1;
    return ((t1 ^ (t1 >>> 14)) >>> 0) / 4294967296;
  };
}

function readExtendedPair(
  extendedStats: unknown,
  key: string,
  defaultHome: number,
  defaultAway: number
): { h: number; a: number } {
  if (extendedStats && typeof extendedStats === "object" && key in extendedStats) {
    const pair = (extendedStats as Record<string, unknown>)[key];
    if (Array.isArray(pair) && typeof pair[0] === "number" && typeof pair[1] === "number") {
      return { h: pair[0], a: pair[1] };
    }
  }
  return { h: defaultHome, a: defaultAway };
}

function buildStatsCategories(match: MatchDetailData, tab: StatsPeriod): StatCategory[] {
  const rng = createSeededRng(match.id + tab);
  const ext = match.result?.extendedStats;
  const multiplier = tab === "Матч" ? 1 : 0.45 + rng() * 0.1;

  const hGoals = tab === "Матч" ? (match.homeScore ?? 0) : Math.round((match.homeScore ?? 0) * multiplier);
  const aGoals = tab === "Матч" ? (match.awayScore ?? 0) : Math.round((match.awayScore ?? 0) * multiplier);

  const basePoss = readExtendedPair(ext, "possession", 50, 50);
  const hPossession =
    tab === "Матч"
      ? basePoss.h
      : Math.min(100, Math.max(0, basePoss.h + Math.floor((rng() - 0.5) * 10)));
  const aPossession = 100 - hPossession;

  const baseShots = readExtendedPair(ext, "shots", 10, 10);
  const hShots = Math.max(hGoals, Math.floor(baseShots.h * multiplier) + Math.floor(rng() * 3));
  const aShots = Math.max(aGoals, Math.floor(baseShots.a * multiplier) + Math.floor(rng() * 3));

  const baseSoT = readExtendedPair(ext, "shotsOnTarget", Math.floor(hShots * 0.4), Math.floor(aShots * 0.4));
  const hSoT = Math.max(hGoals, Math.min(hShots, Math.floor(baseSoT.h * multiplier) + Math.floor(rng() * 2)));
  const aSoT = Math.max(aGoals, Math.min(aShots, Math.floor(baseSoT.a * multiplier) + Math.floor(rng() * 2)));

  const hXg = (hGoals * 0.8 + hSoT * 0.15 + hShots * 0.05 + rng() * 0.5).toFixed(2);
  const aXg = (aGoals * 0.8 + aSoT * 0.15 + aShots * 0.05 + rng() * 0.5).toFixed(2);

  const baseCorners = readExtendedPair(ext, "corners", 4, 4);
  const hCorners = Math.floor(baseCorners.h * multiplier) + Math.floor(rng() * 2);
  const aCorners = Math.floor(baseCorners.a * multiplier) + Math.floor(rng() * 2);

  const baseFouls = readExtendedPair(ext, "fouls", 10, 10);
  const hFouls = Math.floor(baseFouls.h * multiplier) + Math.floor(rng() * 3);
  const aFouls = Math.floor(baseFouls.a * multiplier) + Math.floor(rng() * 3);

  const baseOffsides = readExtendedPair(ext, "offsides", 2, 2);
  const hOffsides = Math.floor(baseOffsides.h * multiplier) + Math.floor(rng() * 2);
  const aOffsides = Math.floor(baseOffsides.a * multiplier) + Math.floor(rng() * 2);

  const basePass = readExtendedPair(ext, "passAccuracy", 80, 80);
  const hPassAcc = Math.min(98, Math.max(50, Math.floor(basePass.h + (rng() - 0.5) * 5)));
  const aPassAcc = Math.min(98, Math.max(50, Math.floor(basePass.a + (rng() - 0.5) * 5)));

  const hPassTotal = Math.floor(hPossession * 8 * multiplier);
  const aPassTotal = Math.floor(aPossession * 8 * multiplier);

  const hYellows =
    tab === "Матч"
      ? match.events.filter((e) => e.type === "YELLOW_CARD" && e.team === "HOME").length
      : Math.floor(hFouls * 0.15 * multiplier + rng());
  const aYellows =
    tab === "Матч"
      ? match.events.filter((e) => e.type === "YELLOW_CARD" && e.team === "AWAY").length
      : Math.floor(aFouls * 0.15 * multiplier + rng());

  const passRow: StatRow = {
    label: "Передачі",
    home: hPassAcc,
    away: aPassAcc,
    isPercent: true,
    homeSub: `(${Math.floor((hPassTotal * hPassAcc) / 100)}/${hPassTotal})`,
    awaySub: `(${Math.floor((aPassTotal * aPassAcc) / 100)}/${aPassTotal})`,
  };

  return [
    {
      title: "Головне",
      stats: [
        { label: "Очікувані голи (xG)", home: hXg, away: aXg, isPercent: false },
        { label: "Володіння м'ячем", home: hPossession, away: aPossession, isPercent: true },
        { label: "Удари", home: hShots, away: aShots, isPercent: false },
        { label: "Удари в площину", home: hSoT, away: aSoT, isPercent: false },
        { label: "Кутові удари", home: hCorners, away: aCorners, isPercent: false },
        passRow,
        { label: "Жовті картки", home: hYellows, away: aYellows, isPercent: false },
      ],
    },
    {
      title: "Атака та удари",
      stats: [
        {
          label: "Удари з меж штрафного",
          home: Math.floor(hShots * 0.7),
          away: Math.floor(aShots * 0.7),
          isPercent: false,
        },
        {
          label: "Удари з-за меж штрафного",
          home: hShots - Math.floor(hShots * 0.7),
          away: aShots - Math.floor(aShots * 0.7),
          isPercent: false,
        },
        { label: "Офсайди", home: hOffsides, away: aOffsides, isPercent: false },
        { label: "Штрафні удари", home: aFouls, away: hFouls, isPercent: false },
      ],
    },
    {
      title: "Захист і воротарі",
      stats: [
        { label: "Фоли", home: hFouls, away: aFouls, isPercent: false },
        {
          label: "Сейви воротаря",
          home: Math.max(0, aSoT - aGoals),
          away: Math.max(0, hSoT - hGoals),
          isPercent: false,
        },
      ],
    },
  ];
}

export function StatsTab({ match }: { match: MatchDetailData }) {
  const [activeTab, setActiveTab] = useState<StatsPeriod>("Матч");
  const categories = buildStatsCategories(match, activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-center border-b border-white/5 pb-2">
        <div className="flex bg-white/5 p-1 rounded-xl">
          {PERIODS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-colors",
                activeTab === tab
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-white/40 hover:text-white/80"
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
            {match.homeTeam.logo && (
              <SportImage
                src={match.homeTeam.logo}
                alt={match.homeTeam.name}
                className="w-8 h-8 object-cover rounded-full bg-white/10 p-0.5"
              />
            )}
            <span className="text-sm font-bold text-[#ee2e24]">{match.homeTeam.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-blue-400">{match.awayTeam.name}</span>
            {match.awayTeam.logo && (
              <SportImage
                src={match.awayTeam.logo}
                alt={match.awayTeam.name}
                className="w-8 h-8 object-cover rounded-full bg-white/10 p-0.5"
              />
            )}
          </div>
        </div>

        {categories.map((cat) => (
          <div key={cat.title}>
            <h4 className="text-center text-white/30 text-[11px] font-black uppercase tracking-widest mb-4">
              {cat.title}
            </h4>
            <div className="space-y-1">
              {cat.stats.map((stat) => {
                const homePercent = calculateStatHomePercent(
                  Math.abs(Number(stat.home)),
                  Math.abs(Number(stat.away))
                );
                return (
                  <div
                    key={stat.label}
                    className="space-y-1.5 py-1.5 hover:bg-white/[0.02] px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex gap-2 items-baseline min-w-[80px]">
                        <span className="font-bold text-white">
                          {stat.home}
                          {stat.isPercent ? "%" : ""}
                        </span>
                        {stat.homeSub && (
                          <span className="text-[10px] text-white/40">{stat.homeSub}</span>
                        )}
                      </div>
                      <span className="text-white/60 text-[13px] flex-1 text-center font-medium leading-tight">
                        {stat.label}
                      </span>
                      <div className="flex gap-2 items-baseline min-w-[80px] justify-end text-right">
                        {stat.awaySub && (
                          <span className="text-[10px] text-white/40">{stat.awaySub}</span>
                        )}
                        <span className="font-bold text-white">
                          {stat.away}
                          {stat.isPercent ? "%" : ""}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden flex mx-1">
                      <div
                        className="bg-[#ee2e24] rounded-l-full transition-all duration-500"
                        style={{ width: `${homePercent}%` }}
                      />
                      <div
                        className="bg-blue-500 rounded-r-full transition-all duration-500"
                        style={{ width: `${100 - homePercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-white/5 to-transparent my-6" />
          </div>
        ))}
      </div>
    </div>
  );
}
