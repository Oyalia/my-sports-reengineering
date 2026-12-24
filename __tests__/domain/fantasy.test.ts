import {
  calculateRemainingBudget,
  calculateRosterCost,
  computePlayerFantasyPrice,
  DEFAULT_FANTASY_BUDGET,
  DEFAULT_PLAYER_FANTASY_PRICE,
  MAX_PLAYER_FANTASY_PRICE,
  MIN_PLAYER_FANTASY_PRICE,
  validateFantasyRoster,
  type FantasyPickRuleInput,
} from "@/lib/domain/fantasy";

function makeValidPicks(count: number): FantasyPickRuleInput[] {
  return Array.from({ length: count }, (_, idx) => ({
    playerId: `player-${idx + 1}`,
    positionIndex: idx,
    isCaptain: idx === 0,
    isViceCaptain: idx === 1,
    isBench: idx >= Math.min(11, count),
  }));
}

describe("Fantasy Domain Rules", () => {
  it("computes clamped deterministic fantasy prices", () => {
    expect(computePlayerFantasyPrice(null)).toBe(DEFAULT_PLAYER_FANTASY_PRICE);
    expect(computePlayerFantasyPrice(0)).toBe(DEFAULT_PLAYER_FANTASY_PRICE);
    expect(computePlayerFantasyPrice(1_000)).toBe(MIN_PLAYER_FANTASY_PRICE);
    expect(computePlayerFantasyPrice(80_000)).toBe(8_000);
    expect(computePlayerFantasyPrice(500_000)).toBe(MAX_PLAYER_FANTASY_PRICE);
  });

  it("computes roster cost and remaining budget accurately", () => {
    expect(calculateRosterCost([5_000, 10_000, 15_000])).toBe(30_000);
    expect(calculateRemainingBudget([40_000, 35_000])).toBe(DEFAULT_FANTASY_BUDGET - 75_000);
    expect(calculateRemainingBudget([60_000, 50_000])).toBe(-10_000);
  });

  it("accepts valid 15, 8, 4, and 2 player rosters", () => {
    for (const size of [15, 8, 4, 2]) {
      expect(validateFantasyRoster(makeValidPicks(size))).toEqual({ valid: true });
    }
  });

  it("rejects unsupported roster sizes", () => {
    expect(validateFantasyRoster(makeValidPicks(7)).valid).toBe(false);
  });

  it("rejects duplicate players and duplicate position slots", () => {
    const dupPlayer = makeValidPicks(4);
    dupPlayer[2].playerId = dupPlayer[0].playerId;
    expect(validateFantasyRoster(dupPlayer).valid).toBe(false);

    const dupSlot = makeValidPicks(4);
    dupSlot[2].positionIndex = dupSlot[0].positionIndex;
    expect(validateFantasyRoster(dupSlot).valid).toBe(false);
  });

  it("rejects captain/vice-captain invariant violations", () => {
    const bothRoles = makeValidPicks(4);
    bothRoles[0].isViceCaptain = true;
    bothRoles[1].isViceCaptain = false;
    expect(validateFantasyRoster(bothRoles).valid).toBe(false);

    const twoCaptains = makeValidPicks(4);
    twoCaptains[2].isCaptain = true;
    expect(validateFantasyRoster(twoCaptains).valid).toBe(false);

    const twoVices = makeValidPicks(4);
    twoVices[2].isViceCaptain = true;
    expect(validateFantasyRoster(twoVices).valid).toBe(false);
  });
});
