export interface TeamStandingInput {
  teamId: string;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface RankedTeamStanding extends TeamStandingInput {
  position: number;
  played: number;
  goalDifference: number;
  points: number;
}

export const POINTS_FOR_WIN = 3;
export const POINTS_FOR_DRAW = 1;

/**
 * Calculates league table points using the standard 3-1-0 system.
 */
export function calculatePoints(wins: number, draws: number): number {
  if (wins < 0 || draws < 0) {
    throw new Error("Wins and draws cannot be negative");
  }
  return wins * POINTS_FOR_WIN + draws * POINTS_FOR_DRAW;
}

/**
 * Calculates goal difference (goals scored minus goals conceded).
 */
export function calculateGoalDifference(goalsFor: number, goalsAgainst: number): number {
  return goalsFor - goalsAgainst;
}

/**
 * Immutably sorts teams by standard football tiebreakers:
 * 1) Points (desc) -> 2) Goal Difference (desc) -> 3) Goals For (desc)
 */
export function sortLeagueStandings<T extends TeamStandingInput>(teams: readonly T[]): T[] {
  return [...teams].sort((a, b) => {
    const pointsDiff = calculatePoints(b.wins, b.draws) - calculatePoints(a.wins, a.draws);
    if (pointsDiff !== 0) return pointsDiff;

    const gdDiff =
      calculateGoalDifference(b.goalsFor, b.goalsAgainst) -
      calculateGoalDifference(a.goalsFor, a.goalsAgainst);
    if (gdDiff !== 0) return gdDiff;

    return b.goalsFor - a.goalsFor;
  });
}

/**
 * Produces full ranked standings rows with computed played, GD, points, and 1-based position.
 */
export function buildRankedStandings(teams: readonly TeamStandingInput[]): RankedTeamStanding[] {
  return sortLeagueStandings(teams).map((team, idx) => ({
    ...team,
    position: idx + 1,
    played: team.wins + team.draws + team.losses,
    goalDifference: calculateGoalDifference(team.goalsFor, team.goalsAgainst),
    points: calculatePoints(team.wins, team.draws),
  }));
}
