export const DEFAULT_FANTASY_BUDGET = 100_000;
export const ALLOWED_FANTASY_ROSTER_SIZES = [15, 8, 4, 2] as const;
export const DEFAULT_PLAYER_FANTASY_PRICE = 6_000;
export const MIN_PLAYER_FANTASY_PRICE = 3_000;
export const MAX_PLAYER_FANTASY_PRICE = 25_000;

export interface FantasyPickRuleInput {
  playerId: string;
  positionIndex: number;
  isCaptain: boolean;
  isViceCaptain: boolean;
  isBench: boolean;
}

export interface FantasyRosterValidation {
  valid: boolean;
  error?: string;
}

/**
 * Derives a deterministic fantasy price from a player's market value (in EUR thousands).
 */
export function computePlayerFantasyPrice(marketValue: number | null | undefined): number {
  if (!marketValue || marketValue <= 0) {
    return DEFAULT_PLAYER_FANTASY_PRICE;
  }
  const scaled = Math.round(marketValue / 10);
  return Math.max(MIN_PLAYER_FANTASY_PRICE, Math.min(MAX_PLAYER_FANTASY_PRICE, scaled));
}

/**
 * Calculates total roster cost from server-side player prices.
 */
export function calculateRosterCost(playerPrices: readonly number[]): number {
  return playerPrices.reduce((sum, price) => sum + price, 0);
}

/**
 * Calculates remaining fantasy budget after deducting roster cost.
 */
export function calculateRemainingBudget(
  playerPrices: readonly number[],
  totalBudget: number = DEFAULT_FANTASY_BUDGET
): number {
  return totalBudget - calculateRosterCost(playerPrices);
}

/**
 * Validates fantasy roster domain invariants:
 * - Supported roster size (15 football, 8 basketball, 4 hockey/volleyball, 2 tennis)
 * - No duplicate player IDs
 * - No duplicate position indices
 * - At most 1 captain and 1 vice-captain, and they cannot be the same player
 */
export function validateFantasyRoster(
  players: readonly FantasyPickRuleInput[]
): FantasyRosterValidation {
  if (!(ALLOWED_FANTASY_ROSTER_SIZES as readonly number[]).includes(players.length)) {
    return {
      valid: false,
      error: "Необхідно обрати правильну кількість гравців для цього виду спорту.",
    };
  }

  const seenPlayers = new Set<string>();
  const seenSlots = new Set<number>();
  let captains = 0;
  let viceCaptains = 0;

  for (const pick of players) {
    if (seenPlayers.has(pick.playerId)) {
      return { valid: false, error: "У складі не може бути дублікатів гравців." };
    }
    seenPlayers.add(pick.playerId);

    if (seenSlots.has(pick.positionIndex)) {
      return { valid: false, error: "Два гравці не можуть займати один і той самий слот." };
    }
    seenSlots.add(pick.positionIndex);

    if (pick.isCaptain && pick.isViceCaptain) {
      return { valid: false, error: "Один гравець не може бути одночасно капітаном і віце-капітаном." };
    }
    if (pick.isCaptain) captains += 1;
    if (pick.isViceCaptain) viceCaptains += 1;
  }

  if (captains > 1) {
    return { valid: false, error: "У команді може бути лише один капітан." };
  }
  if (viceCaptains > 1) {
    return { valid: false, error: "У команді може бути лише один віце-капітан." };
  }

  return { valid: true };
}
