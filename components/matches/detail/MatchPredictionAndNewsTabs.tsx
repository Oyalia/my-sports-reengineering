"use client";

import { useState } from "react";
import { MessageCircle, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatchDetailData } from "./types";

type PickSide = "home" | "draw" | "away";

export function NewsTab({ match }: { match: MatchDetailData }) {
  const news = [
    {
      id: 1,
      title: `Тренер ${match.homeTeam.name} прокоментував підготовку до матчу`,
      time: "2 години тому",
      source: "Sport.ua",
    },
    {
      id: 2,
      title: `Ключовий гравець ${match.awayTeam.name} може пропустити гру через травму`,
      time: "5 годин тому",
      source: "Football.ua",
    },
    {
      id: 3,
      title: "Історія протистоянь: хто вийде переможцем?",
      time: "1 день тому",
      source: "MySports",
    },
  ];

  return (
    <div className="space-y-4">
      {news.map((item) => (
        <div
          key={item.id}
          className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5 hover:bg-white/[0.04] transition-colors"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#ee2e24]">
              {item.source}
            </span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="text-xs text-white/40">{item.time}</span>
          </div>
          <h3 className="text-white font-bold text-base">{item.title}</h3>
        </div>
      ))}
    </div>
  );
}

function persistPrediction(entry: {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  pick: PickSide;
  pickLabel: string;
}) {
  try {
    const existing: unknown[] = JSON.parse(localStorage.getItem("userPredictions") || "[]");
    existing.unshift({ ...entry, timestamp: new Date().getTime() });
    localStorage.setItem("userPredictions", JSON.stringify(existing.slice(0, 10)));
  } catch {
    // Ignore storage quota errors
  }
}

export function PredictionTab({ match }: { match: MatchDetailData }) {
  const [userPick, setUserPick] = useState<PickSide | null>(null);
  const [voted, setVoted] = useState(false);

  const isFinished = match.status === "FINISHED";

  const handleVote = (pick: PickSide, pickLabel: string) => {
    setUserPick(pick);
    setVoted(true);
    persistPrediction({
      matchId: match.id,
      homeTeam: match.homeTeam.name,
      awayTeam: match.awayTeam.name,
      pick,
      pickLabel,
    });
  };

  const homeStanding = match.standings.find((s) => s.team.name === match.homeTeam.name);
  const awayStanding = match.standings.find((s) => s.team.name === match.awayTeam.name);

  let homeChance = 38;
  let drawChance = 30;
  let awayChance = 32;
  let domLabel = "Рівні суперники";
  let domTeam: "home" | "away" | "equal" = "equal";

  if (isFinished) {
    const h = match.homeScore ?? 0;
    const a = match.awayScore ?? 0;
    if (h > a) {
      homeChance = 78;
      drawChance = 15;
      awayChance = 7;
      domLabel = `Фактичний переможець: ${match.homeTeam.name}`;
      domTeam = "home";
    } else if (a > h) {
      homeChance = 9;
      drawChance = 21;
      awayChance = 70;
      domLabel = `Фактичний переможець: ${match.awayTeam.name}`;
      domTeam = "away";
    } else {
      homeChance = 25;
      drawChance = 55;
      awayChance = 20;
      domLabel = "Матч завершився внічию";
    }
  } else if (homeStanding && awayStanding) {
    const diff = awayStanding.position - homeStanding.position;
    if (diff > 5) {
      homeChance = 65;
      drawChance = 20;
      awayChance = 15;
      domLabel = `Домінант: ${match.homeTeam.name}`;
      domTeam = "home";
    } else if (diff < -5) {
      homeChance = 15;
      drawChance = 20;
      awayChance = 65;
      domLabel = `Домінант: ${match.awayTeam.name}`;
      domTeam = "away";
    } else if (diff > 0) {
      homeChance = 45;
      drawChance = 30;
      awayChance = 25;
      domLabel = `Незначна перевага: ${match.homeTeam.name}`;
      domTeam = "home";
    } else {
      homeChance = 25;
      drawChance = 30;
      awayChance = 45;
      domLabel = `Незначна перевага: ${match.awayTeam.name}`;
      domTeam = "away";
    }
  }

  const options = [
    {
      id: "home" as const,
      label: match.homeTeam.name,
      shortLabel: match.homeTeam.shortName || match.homeTeam.name,
      chance: homeChance,
      color: "bg-[#ee2e24]",
    },
    { id: "draw" as const, label: "Нічия", shortLabel: "Нічия", chance: drawChance, color: "bg-yellow-500" },
    {
      id: "away" as const,
      label: match.awayTeam.name,
      shortLabel: match.awayTeam.shortName || match.awayTeam.name,
      chance: awayChance,
      color: "bg-blue-500",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
          <h3 className="text-sm font-bold text-white">Шанс на перемогу</h3>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5",
            domTeam === "equal"
              ? "bg-yellow-500/10 text-yellow-400"
              : domTeam === "home"
              ? "bg-[#ee2e24]/10 text-[#ee2e24]"
              : "bg-blue-500/10 text-blue-400"
          )}
        >
          <Zap className="h-3 w-3" />
          {domLabel}
        </div>
        <div className="space-y-3 mb-5">
          {options.map((opt) => (
            <div key={opt.id} className="flex items-center gap-3">
              <span className="text-xs text-white/60 font-medium w-24 truncate">
                {opt.shortLabel}
              </span>
              <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`${opt.color} h-full rounded-full transition-all duration-700`}
                  style={{ width: `${opt.chance}%` }}
                />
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
              {options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleVote(opt.id, opt.label)}
                  className={cn(
                    "py-3 px-2 rounded-xl border text-xs font-bold text-center transition-all hover:scale-105 text-white/80",
                    opt.id === "home"
                      ? "border-[#ee2e24]/30 hover:bg-[#ee2e24]/10 hover:border-[#ee2e24]"
                      : opt.id === "draw"
                      ? "border-yellow-500/30 hover:bg-yellow-500/10 hover:border-yellow-500"
                      : "border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-500"
                  )}
                >
                  <p className="truncate">{opt.shortLabel}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{opt.chance}%</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="text-white font-bold">
                Твій вибір: {options.find((o) => o.id === userPick)?.label}
              </p>
              <p className="text-white/40 text-xs mt-1">Дякуємо за прогноз!</p>
              <button
                type="button"
                onClick={() => {
                  setVoted(false);
                  setUserPick(null);
                }}
                className="mt-3 text-xs text-white/30 hover:text-white/60 transition-colors underline"
              >
                Змінити прогноз
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
