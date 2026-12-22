import type { PrismaClient } from "@prisma/client";
import type { Server as SocketIOServer } from "socket.io";
import { determineMatchWinner } from "@/lib/domain/match";
import { createLogger } from "@/lib/logger";

const log = createLogger("match-simulator");

export const MATCH_REGULATION_MINUTES = 90;
export const SIMULATION_TICK_INTERVAL_MS = 10_000;
export const EVENT_TRIGGER_PROBABILITY = 0.1;

export type SimulatedEventType = "GOAL" | "YELLOW_CARD" | "RED_CARD" | "SUBSTITUTION";

export interface SimulatorEmitter {
  to: (room: string) => {
    emit: (event: string, payload: Record<string, unknown>) => unknown;
  };
}

export interface SimulatorDependencies {
  prisma: Pick<PrismaClient, "match" | "matchResult" | "matchEvent">;
  io: SimulatorEmitter;
  random?: () => number;
}

/**
 * Maps a uniform random number in [0, 1) to a football match event type.
 */
export function selectSimulatedEventType(roll: number): SimulatedEventType {
  if (roll < 0.1) return "GOAL";
  if (roll < 0.5) return "YELLOW_CARD";
  if (roll < 0.6) return "RED_CARD";
  return "SUBSTITUTION";
}

/**
 * Executes a single simulation tick across all currently LIVE matches.
 * Isolated from HTTP/Socket bootstrap for deterministic unit testing.
 */
export async function runLiveMatchesSimulationTick({
  prisma,
  io,
  random = Math.random,
}: SimulatorDependencies): Promise<number> {
  const liveMatches = await prisma.match.findMany({
    where: { status: "LIVE" },
    include: {
      homeTeam: { include: { players: true } },
      awayTeam: { include: { players: true } },
    },
  });

  for (const match of liveMatches) {
    const nextMinute = (match.minute ?? 0) + 1;
    const room = `match-${match.id}`;
    let homeScore = match.homeScore ?? 0;
    let awayScore = match.awayScore ?? 0;

    if (nextMinute >= MATCH_REGULATION_MINUTES) {
      const winner = determineMatchWinner(homeScore, awayScore);

      await prisma.match.update({
        where: { id: match.id },
        data: { status: "FINISHED", minute: MATCH_REGULATION_MINUTES },
      });

      await prisma.matchResult.upsert({
        where: { matchId: match.id },
        update: { homeScore, awayScore, winner },
        create: { matchId: match.id, homeScore, awayScore, winner },
      });

      io.to(room).emit("match-finished", { matchId: match.id });
      log.info("Live match finished", { matchId: match.id, homeScore, awayScore, winner });
      continue;
    }

    await prisma.match.update({
      where: { id: match.id },
      data: { minute: nextMinute },
    });

    io.to(room).emit("time-update", { matchId: match.id, minute: nextMinute });

    if (random() >= EVENT_TRIGGER_PROBABILITY) {
      continue;
    }

    const isHome = random() > 0.5;
    const team = isHome ? match.homeTeam : match.awayTeam;
    if (team.players.length === 0) continue;

    const player = team.players[Math.floor(random() * team.players.length)];
    const type = selectSimulatedEventType(random());

    if (type === "GOAL") {
      if (isHome) homeScore += 1;
      else awayScore += 1;

      await prisma.match.update({
        where: { id: match.id },
        data: { homeScore, awayScore },
      });
    }

    const dbEvent = await prisma.matchEvent.create({
      data: {
        matchId: match.id,
        type,
        minute: nextMinute,
        team: isHome ? "HOME" : "AWAY",
        playerId: player.id,
        playerName: player.name,
        detail: type === "SUBSTITUTION" ? "Заміна" : undefined,
      },
    });

    io.to(room).emit("live-event", {
      id: dbEvent.id,
      matchId: match.id,
      type,
      team: isHome ? "HOME" : "AWAY",
      minute: nextMinute,
      playerName: player.name,
      timestamp: dbEvent.createdAt.toISOString(),
      homeScore,
      awayScore,
    });

    log.debug("Simulated match event", {
      matchId: match.id,
      type,
      minute: nextMinute,
      player: player.name,
    });
  }

  return liveMatches.length;
}

export function startLiveMatchSimulator(
  prisma: PrismaClient,
  io: SocketIOServer,
  intervalMs: number = SIMULATION_TICK_INTERVAL_MS
): () => void {
  const timer = setInterval(() => {
    void runLiveMatchesSimulationTick({ prisma, io }).catch((error) => {
      log.error("Match simulation tick failed", { error });
    });
  }, intervalMs);

  return () => clearInterval(timer);
}
