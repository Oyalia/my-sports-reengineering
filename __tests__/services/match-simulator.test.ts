import {
  runLiveMatchesSimulationTick,
  selectSimulatedEventType,
  type SimulatorDependencies,
} from "@/lib/realtime/match-simulator";

describe("Realtime Match Simulator", () => {
  it("maps random rolls deterministically to event types", () => {
    expect(selectSimulatedEventType(0.05)).toBe("GOAL");
    expect(selectSimulatedEventType(0.3)).toBe("YELLOW_CARD");
    expect(selectSimulatedEventType(0.55)).toBe("RED_CARD");
    expect(selectSimulatedEventType(0.8)).toBe("SUBSTITUTION");
  });

  it("finishes match at minute 90, upserts MatchResult, and emits match-finished", async () => {
    const emit = jest.fn();
    const deps: SimulatorDependencies = {
      io: { to: jest.fn(() => ({ emit })) },
      prisma: {
        match: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: "m-90",
              minute: 89,
              homeScore: 2,
              awayScore: 1,
              homeTeam: { players: [] },
              awayTeam: { players: [] },
            },
          ]),
          update: jest.fn().mockResolvedValue({}),
        } as unknown as SimulatorDependencies["prisma"]["match"],
        matchResult: {
          upsert: jest.fn().mockResolvedValue({}),
        } as unknown as SimulatorDependencies["prisma"]["matchResult"],
        matchEvent: {
          create: jest.fn(),
        } as unknown as SimulatorDependencies["prisma"]["matchEvent"],
      },
    };

    const processed = await runLiveMatchesSimulationTick(deps);
    expect(processed).toBe(1);
    expect(deps.prisma.match.update).toHaveBeenCalledWith({
      where: { id: "m-90" },
      data: { status: "FINISHED", minute: 90 },
    });
    expect(deps.prisma.matchResult.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { matchId: "m-90" },
        update: { homeScore: 2, awayScore: 1, winner: "HOME" },
      })
    );
    expect(emit).toHaveBeenCalledWith("match-finished", { matchId: "m-90" });
  });

  it("advances minute, simulates a GOAL event, updates score, and emits live-event", async () => {
    const emit = jest.fn();
    // Sequence: trigger roll (0.01 < 0.1), isHome roll (0.9 > 0.5 -> HOME), player idx (0), event roll (0.05 -> GOAL)
    const rolls = [0.01, 0.9, 0.0, 0.05];
    let idx = 0;

    const deps: SimulatorDependencies = {
      random: () => rolls[idx++] ?? 0.5,
      io: { to: jest.fn(() => ({ emit })) },
      prisma: {
        match: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: "m-live",
              minute: 34,
              homeScore: 0,
              awayScore: 0,
              homeTeam: { players: [{ id: "p-1", name: "Mudryk" }] },
              awayTeam: { players: [{ id: "p-2", name: "Saka" }] },
            },
          ]),
          update: jest.fn().mockResolvedValue({}),
        } as unknown as SimulatorDependencies["prisma"]["match"],
        matchResult: {
          upsert: jest.fn(),
        } as unknown as SimulatorDependencies["prisma"]["matchResult"],
        matchEvent: {
          create: jest.fn().mockResolvedValue({
            id: "ev-goal",
            createdAt: new Date("2026-12-20T12:00:00Z"),
          }),
        } as unknown as SimulatorDependencies["prisma"]["matchEvent"],
      },
    };

    await runLiveMatchesSimulationTick(deps);
    expect(emit).toHaveBeenCalledWith("time-update", { matchId: "m-live", minute: 35 });
    expect(deps.prisma.match.update).toHaveBeenCalledWith({
      where: { id: "m-live" },
      data: { homeScore: 1, awayScore: 0 },
    });
    expect(emit).toHaveBeenCalledWith(
      "live-event",
      expect.objectContaining({
        id: "ev-goal",
        type: "GOAL",
        team: "HOME",
        homeScore: 1,
        awayScore: 0,
        playerName: "Mudryk",
      })
    );
  });
});
