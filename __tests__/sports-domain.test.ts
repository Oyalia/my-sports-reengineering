/**
 * Unit tests for real production domain modules:
 *  - lib/domain/match.ts
 *  - lib/domain/standings.ts
 */

import type { SportType } from "@prisma/client";
import {
  formatMatchScore,
  getMatchStatusLabel,
  determineMatchWinner,
  filterMatchesBySport,
  validateMatchData,
  getFormBadgeMeta,
  calculateStatHomePercent,
} from "@/lib/domain/match";
import {
  calculatePoints,
  calculateGoalDifference,
  sortLeagueStandings,
  buildRankedStandings,
  type TeamStandingInput,
} from "@/lib/domain/standings";

describe("formatMatchScore", () => {
  it('returns "vs" when scores are missing', () => {
    expect(formatMatchScore(null, null)).toBe("vs");
    expect(formatMatchScore(undefined, undefined)).toBe("vs");
  });

  it('returns "vs" when only one score is missing', () => {
    expect(formatMatchScore(1, null)).toBe("vs");
    expect(formatMatchScore(null, 0)).toBe("vs");
  });

  it("formats zero score properly", () => {
    expect(formatMatchScore(0, 0)).toBe("0 : 0");
  });

  it("formats non-zero scores properly", () => {
    expect(formatMatchScore(3, 1)).toBe("3 : 1");
    expect(formatMatchScore(0, 4)).toBe("0 : 4");
    expect(formatMatchScore(10, 0)).toBe("10 : 0");
  });
});

describe("getMatchStatusLabel", () => {
  it('returns "Заплановано" for SCHEDULED', () => {
    expect(getMatchStatusLabel("SCHEDULED")).toBe("Заплановано");
  });

  it("returns minute label for LIVE when minute is provided", () => {
    expect(getMatchStatusLabel("LIVE", 45)).toBe("45'");
    expect(getMatchStatusLabel("LIVE", 90)).toBe("90'");
  });

  it('returns "LIVE" when minute is absent', () => {
    expect(getMatchStatusLabel("LIVE", null)).toBe("LIVE");
    expect(getMatchStatusLabel("LIVE")).toBe("LIVE");
  });

  it("returns localized labels for remaining statuses", () => {
    expect(getMatchStatusLabel("HALFTIME")).toBe("Перерва");
    expect(getMatchStatusLabel("FINISHED")).toBe("Завершено");
    expect(getMatchStatusLabel("CANCELLED")).toBe("Скасовано");
    expect(getMatchStatusLabel("POSTPONED")).toBe("Відкладено");
  });
});

describe("determineMatchWinner & helpers", () => {
  it("determines HOME, AWAY, and DRAW correctly", () => {
    expect(determineMatchWinner(2, 1)).toBe("HOME");
    expect(determineMatchWinner(0, 3)).toBe("AWAY");
    expect(determineMatchWinner(1, 1)).toBe("DRAW");
  });

  it("distinguishes Win, Draw, and Loss badges unambiguously", () => {
    expect(getFormBadgeMeta("W").label).toBe("В");
    expect(getFormBadgeMeta("D").label).toBe("Н");
    expect(getFormBadgeMeta("L").label).toBe("П");
  });

  it("computes stat bar percentages safely", () => {
    expect(calculateStatHomePercent(0, 0)).toBe(50);
    expect(calculateStatHomePercent(60, 40)).toBe(60);
    expect(calculateStatHomePercent(1, 3)).toBe(25);
  });
});

describe("calculatePoints & calculateGoalDifference", () => {
  it("computes 3-1-0 league points", () => {
    expect(calculatePoints(1, 0)).toBe(3);
    expect(calculatePoints(0, 1)).toBe(1);
    expect(calculatePoints(10, 5)).toBe(35);
    expect(calculatePoints(0, 0)).toBe(0);
  });

  it("throws on negative wins or draws", () => {
    expect(() => calculatePoints(-1, 0)).toThrow("Wins and draws cannot be negative");
    expect(() => calculatePoints(0, -1)).toThrow("Wins and draws cannot be negative");
  });

  it("computes positive, negative, and zero goal difference", () => {
    expect(calculateGoalDifference(10, 5)).toBe(5);
    expect(calculateGoalDifference(2, 7)).toBe(-5);
    expect(calculateGoalDifference(3, 3)).toBe(0);
  });
});

describe("sortLeagueStandings & buildRankedStandings", () => {
  const mockTeams: TeamStandingInput[] = [
    { teamId: "team-c", wins: 3, draws: 0, losses: 2, goalsFor: 8, goalsAgainst: 7 },
    { teamId: "team-a", wins: 5, draws: 1, losses: 0, goalsFor: 15, goalsAgainst: 4 },
    { teamId: "team-b", wins: 4, draws: 0, losses: 2, goalsFor: 10, goalsAgainst: 5 },
  ];

  it("sorts by points descending without mutating input", () => {
    const original = [...mockTeams];
    const sorted = sortLeagueStandings(mockTeams);
    expect(sorted.map((t) => t.teamId)).toEqual(["team-a", "team-b", "team-c"]);
    expect(mockTeams).toEqual(original);
  });

  it("breaks ties by goal difference and then goals scored", () => {
    const tied: TeamStandingInput[] = [
      { teamId: "team-x", wins: 3, draws: 0, losses: 2, goalsFor: 8, goalsAgainst: 8 },
      { teamId: "team-y", wins: 3, draws: 0, losses: 2, goalsFor: 10, goalsAgainst: 7 },
    ];
    const ranked = buildRankedStandings(tied);
    expect(ranked[0].teamId).toBe("team-y");
    expect(ranked[0].position).toBe(1);
    expect(ranked[0].points).toBe(9);
    expect(ranked[0].goalDifference).toBe(3);
    expect(ranked[1].position).toBe(2);
  });

  it("handles empty arrays", () => {
    expect(sortLeagueStandings([])).toEqual([]);
  });
});

describe("filterMatchesBySport", () => {
  const matches = [
    { id: "1", sport: "FOOTBALL" as SportType, title: "Match 1" },
    { id: "2", sport: "BASKETBALL" as SportType, title: "Match 2" },
    { id: "3", sport: "FOOTBALL" as SportType, title: "Match 3" },
    { id: "4", sport: "TENNIS" as SportType, title: "Match 4" },
  ];

  it("filters matches by sport immutably", () => {
    const football = filterMatchesBySport(matches, "FOOTBALL");
    expect(football).toHaveLength(2);
    expect(filterMatchesBySport(matches, "HOCKEY")).toEqual([]);
    expect(matches).toHaveLength(4);
  });
});

describe("validateMatchData", () => {
  const now = new Date("2026-12-12T12:00:00Z");
  const validData = {
    homeTeamId: "team-1",
    awayTeamId: "team-2",
    leagueId: "league-1",
    startTime: new Date("2026-12-13T12:00:00Z"),
    sport: "FOOTBALL" as SportType,
  };

  it("accepts valid match data", () => {
    const result = validateMatchData(validData, now);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects missing required fields and identical teams", () => {
    expect(validateMatchData({ ...validData, homeTeamId: undefined }, now).errors).toContain(
      "homeTeamId is required"
    );
    expect(validateMatchData({ ...validData, awayTeamId: undefined }, now).errors).toContain(
      "awayTeamId is required"
    );
    expect(validateMatchData({ ...validData, awayTeamId: "team-1" }, now).errors).toContain(
      "homeTeamId and awayTeamId must be different"
    );
  });

  it("rejects dates older than 1 year and accumulates multiple errors", () => {
    const stale = validateMatchData(
      { ...validData, startTime: new Date("2024-01-01T00:00:00Z") },
      now
    );
    expect(stale.valid).toBe(false);
    expect(stale.errors).toContain("startTime cannot be more than 1 year in the past");

    const empty = validateMatchData({}, now);
    expect(empty.valid).toBe(false);
    expect(empty.errors.length).toBeGreaterThan(1);
  });
});
