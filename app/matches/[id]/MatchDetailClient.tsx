"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { getSocket } from "@/lib/socket";
import { getMatchById } from "@/actions/catalog";
import { MatchHeader } from "@/components/matches/detail/MatchHeader";
import {
  H2HTab,
  OverviewTab,
  TableTab,
} from "@/components/matches/detail/OverviewAndStandingsTabs";
import { StatsTab } from "@/components/matches/detail/MatchStatsTab";
import { LineupsTab } from "@/components/matches/detail/MatchLineupsTab";
import {
  NewsTab,
  PredictionTab,
} from "@/components/matches/detail/MatchPredictionAndNewsTabs";
import type { MatchDetailData, MatchDetailEvent } from "@/components/matches/detail/types";

const TABS = [
  { id: "overview", label: "Огляд" },
  { id: "lineups", label: "Склади" },
  { id: "stats", label: "Статистика" },
  { id: "table", label: "Таблиця" },
  { id: "h2h", label: "H2H" },
  { id: "prediction", label: "Коефіцієнти" },
  { id: "news", label: "Новини" },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface LiveOverlay {
  status?: string;
  minute?: number | null;
  homeScore?: number | null;
  awayScore?: number | null;
  extraEvents: MatchDetailEvent[];
}

export function MatchDetailClient({ matchId }: { matchId: string }) {
  const { data: serverMatch } = useQuery<MatchDetailData>({
    queryKey: ["match", matchId],
    queryFn: async () => {
      const res = await getMatchById(matchId);
      if (!res.success || !res.data) throw new Error("Match not found");
      return res.data as unknown as MatchDetailData;
    },
    refetchInterval: 30_000,
  });

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [liveOverlay, setLiveOverlay] = useState<LiveOverlay>({ extraEvents: [] });
  const [scoreChanged, setScoreChanged] = useState<"HOME" | "AWAY" | null>(null);
  const [flashEvent, setFlashEvent] = useState<MatchDetailEvent | null>(null);

  const liveMatchId = serverMatch?.id;
  const liveMatchStatus = serverMatch?.status;

  useEffect(() => {
    if (!liveMatchId || liveMatchStatus === "FINISHED") return;

    const socket = getSocket();
    socket.connect();
    socket.emit("join-match", liveMatchId);

    const handleLiveEvent = (event: MatchDetailEvent) => {
      setLiveOverlay((prev) => {
        if (prev.extraEvents.some((e) => e.id === event.id)) return prev;
        const next: LiveOverlay = {
          ...prev,
          extraEvents: [event, ...prev.extraEvents],
        };
        if (event.type === "GOAL" || event.type === "PENALTY_SCORED") {
          if (event.team === "HOME" && typeof event.homeScore === "number") {
            next.homeScore = event.homeScore;
            setScoreChanged("HOME");
          } else if (event.team === "AWAY" && typeof event.awayScore === "number") {
            next.awayScore = event.awayScore;
            setScoreChanged("AWAY");
          }
          setTimeout(() => setScoreChanged(null), 2000);
        }
        return next;
      });
      setFlashEvent(event);
      setTimeout(() => setFlashEvent(null), 4000);
    };

    const handleTimeUpdate = (data: { matchId: string; minute: number }) => {
      if (data.matchId === liveMatchId) {
        setLiveOverlay((prev) => ({ ...prev, minute: data.minute }));
      }
    };

    const handleFinished = (data: { matchId: string }) => {
      if (data.matchId === liveMatchId) {
        setLiveOverlay((prev) => ({ ...prev, status: "FINISHED", minute: 90 }));
      }
    };

    socket.on("live-event", handleLiveEvent);
    socket.on("time-update", handleTimeUpdate);
    socket.on("match-finished", handleFinished);

    return () => {
      socket.emit("leave-match", liveMatchId);
      socket.off("live-event", handleLiveEvent);
      socket.off("time-update", handleTimeUpdate);
      socket.off("match-finished", handleFinished);
    };
  }, [liveMatchId, liveMatchStatus]);

  const match = useMemo<MatchDetailData | null>(() => {
    if (!serverMatch) return null;
    const existingIds = new Set(serverMatch.events.map((e) => e.id));
    const mergedEvents = [
      ...liveOverlay.extraEvents.filter((e) => !existingIds.has(e.id)),
      ...serverMatch.events,
    ];
    return {
      ...serverMatch,
      status: liveOverlay.status ?? serverMatch.status,
      minute: liveOverlay.minute ?? serverMatch.minute,
      homeScore: liveOverlay.homeScore ?? serverMatch.homeScore,
      awayScore: liveOverlay.awayScore ?? serverMatch.awayScore,
      events: mergedEvents,
    };
  }, [serverMatch, liveOverlay]);

  if (!match) return null;

  return (
    <>
      <MatchHeader match={match} flashEvent={flashEvent} scoreChanged={scoreChanged} />

      <div className="sticky top-[57px] z-20 bg-[#001018] border-b border-white/[0.06]">
        <div className="flex overflow-x-auto scrollbar-none max-w-3xl mx-auto px-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all shrink-0",
                activeTab === tab.id
                  ? "text-[#ee2e24] border-[#ee2e24]"
                  : "text-white/40 border-transparent hover:text-white/70 hover:border-white/10"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-6 max-w-3xl mx-auto">
        {activeTab === "overview" && <OverviewTab match={match} />}
        {activeTab === "lineups" && <LineupsTab match={match} />}
        {activeTab === "stats" && <StatsTab match={match} />}
        {activeTab === "table" && <TableTab match={match} />}
        {activeTab === "h2h" && <H2HTab match={match} />}
        {activeTab === "prediction" && <PredictionTab match={match} />}
        {activeTab === "news" && <NewsTab match={match} />}
      </div>
    </>
  );
}
