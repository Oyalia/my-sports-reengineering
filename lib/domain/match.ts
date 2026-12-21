import type { MatchStatus, SportType } from "@prisma/client";

export type MatchWinner = "HOME" | "AWAY" | "DRAW";

export interface MatchValidationInput {
  homeTeamId?: string;
  awayTeamId?: string;
  leagueId?: string;
  startTime?: Date;
  sport?: SportType;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface FormBadgeMeta {
  label: string;
  bgClass: string;
  title: string;
}

const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;

/**
 * Formats match score for display. Returns "vs" when either score is missing.
 */
export function formatMatchScore(
  homeScore: number | null | undefined,
  awayScore: number | null | undefined
): string {
  if (homeScore === null || homeScore === undefined || awayScore === null || awayScore === undefined) {
    return "vs";
  }
  return `${homeScore} : ${awayScore}`;
}

/**
 * Returns localized display label for a match status and optional live minute.
 */
export function getMatchStatusLabel(
  status: MatchStatus,
  minute?: number | null
): string {
  switch (status) {
    case "SCHEDULED":
      return "Заплановано";
    case "LIVE":
      return minute ? `${minute}'` : "LIVE";
    case "HALFTIME":
      return "Перерва";
    case "FINISHED":
      return "Завершено";
    case "CANCELLED":
      return "Скасовано";
    case "POSTPONED":
      return "Відкладено";
    default:
      return "Невідомо";
  }
}

/**
 * Determines match winner from final scores.
 */
export function determineMatchWinner(homeScore: number, awayScore: number): MatchWinner {
  if (homeScore > awayScore) return "HOME";
  if (homeScore < awayScore) return "AWAY";
  return "DRAW";
}

/**
 * Filters a collection of matches by sport type without mutating the source array.
 */
export function filterMatchesBySport<T extends { sport?: SportType; sportType?: SportType }>(
  matches: readonly T[],
  sport: SportType
): T[] {
  return matches.filter((m) => (m.sport ?? m.sportType) === sport);
}

/**
 * Validates domain invariants for scheduling a match.
 */
export function validateMatchData(
  data: MatchValidationInput,
  now: Date = new Date()
): ValidationResult {
  const errors: string[] = [];

  if (!data.homeTeamId) errors.push("homeTeamId is required");
  if (!data.awayTeamId) errors.push("awayTeamId is required");
  if (!data.leagueId) errors.push("leagueId is required");
  if (!data.startTime) errors.push("startTime is required");

  if (data.homeTeamId && data.awayTeamId && data.homeTeamId === data.awayTeamId) {
    errors.push("homeTeamId and awayTeamId must be different");
  }

  if (data.startTime && data.startTime.getTime() < now.getTime() - ONE_YEAR_MS) {
    errors.push("startTime cannot be more than 1 year in the past");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Maps W/D/L form character to unambiguous Ukrainian badge metadata.
 * Fixes legacy bug where both Win (W) and Loss (L) rendered "П".
 */
export function getFormBadgeMeta(char: string): FormBadgeMeta {
  const normalized = char.trim().toUpperCase();
  if (normalized === "W") {
    return { label: "В", bgClass: "bg-green-500", title: "Виграш" };
  }
  if (normalized === "D") {
    return { label: "Н", bgClass: "bg-yellow-500", title: "Нічия" };
  }
  return { label: "П", bgClass: "bg-red-600", title: "Поразка" };
}

/**
 * Calculates home percentage for comparative match stat bars safely (handles 0/0).
 */
export function calculateStatHomePercent(home: number, away: number): number {
  const total = home + away;
  if (total <= 0) return 50;
  return Math.round((home / total) * 100);
}
