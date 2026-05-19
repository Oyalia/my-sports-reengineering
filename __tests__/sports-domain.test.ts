/**
 * Юніт-тести для бізнес-логіки SportsDomain
 * 
 * Охоплює:
 *  - formatMatchScore()   — форматування рахунку матчу
 *  - getMatchStatus()     — визначення статусу матчу
 *  - calculateLeagueStandings() — обчислення турнірної таблиці
 *  - filterMatchesBySport()     — фільтрація матчів за видом спорту
 *  - validateMatchData()        — валідація даних матчу
 */

// ─── Types (мокаємо Prisma enum для ізольованого тестування) ─────────────────
type MatchStatus = 'SCHEDULED' | 'LIVE' | 'HALFTIME' | 'FINISHED' | 'CANCELLED' | 'POSTPONED';
type Sport = 'FOOTBALL' | 'BASKETBALL' | 'TENNIS' | 'HOCKEY' | 'VOLLEYBALL';

interface MatchScore {
  homeScore: number | null;
  awayScore: number | null;
}

interface MatchData {
  homeTeamId: string;
  awayTeamId: string;
  leagueId: string;
  startTime: Date;
  sport: Sport;
}

interface TeamResult {
  teamId: string;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

// ─── Бізнес-логіка (утиліти для тестування) ──────────────────────────────────

/**
 * Форматує рахунок матчу для відображення
 * @param homeScore - голи господарів (null = матч не розпочато)
 * @param awayScore - голи гостей
 * @returns рядок рахунку або статус
 */
function formatMatchScore(homeScore: number | null, awayScore: number | null): string {
  if (homeScore === null || awayScore === null) {
    return 'vs';
  }
  return `${homeScore} : ${awayScore}`;
}

/**
 * Визначає відображуваний статус матчу
 */
function getMatchStatusLabel(status: MatchStatus, minute?: number | null): string {
  switch (status) {
    case 'SCHEDULED':  return 'Заплановано';
    case 'LIVE':       return minute ? `${minute}'` : 'LIVE';
    case 'HALFTIME':   return 'Перерва';
    case 'FINISHED':   return 'Завершено';
    case 'CANCELLED':  return 'Скасовано';
    case 'POSTPONED':  return 'Відкладено';
    default:           return 'Невідомо';
  }
}

/**
 * Обчислює очки команди у турнірній таблиці (система: 3-1-0)
 */
function calculatePoints(wins: number, draws: number): number {
  if (wins < 0 || draws < 0) throw new Error('Wins and draws cannot be negative');
  return wins * 3 + draws * 1;
}

/**
 * Обчислює різницю голів
 */
function calculateGoalDifference(goalsFor: number, goalsAgainst: number): number {
  return goalsFor - goalsAgainst;
}

/**
 * Сортує команди у турнірній таблиці
 * Критерії: очки → різниця голів → забиті голи
 */
function sortLeagueStandings(teams: TeamResult[]): TeamResult[] {
  return [...teams].sort((a, b) => {
    const pointsA = calculatePoints(a.wins, a.draws);
    const pointsB = calculatePoints(b.wins, b.draws);
    if (pointsA !== pointsB) return pointsB - pointsA;

    const gdA = calculateGoalDifference(a.goalsFor, a.goalsAgainst);
    const gdB = calculateGoalDifference(b.goalsFor, b.goalsAgainst);
    if (gdA !== gdB) return gdB - gdA;

    return b.goalsFor - a.goalsFor;
  });
}

/**
 * Фільтрує масив матчів за видом спорту
 */
function filterMatchesBySport<T extends { sport: Sport }>(matches: T[], sport: Sport): T[] {
  return matches.filter(m => m.sport === sport);
}

/**
 * Валідує дані для створення матчу
 */
function validateMatchData(data: Partial<MatchData>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.homeTeamId) errors.push('homeTeamId is required');
  if (!data.awayTeamId) errors.push('awayTeamId is required');
  if (!data.leagueId)   errors.push('leagueId is required');
  if (!data.startTime)  errors.push('startTime is required');
  if (data.homeTeamId && data.awayTeamId && data.homeTeamId === data.awayTeamId) {
    errors.push('homeTeamId and awayTeamId must be different');
  }
  if (data.startTime && data.startTime < new Date(Date.now() - 1000 * 60 * 60 * 24 * 365)) {
    errors.push('startTime cannot be more than 1 year in the past');
  }

  return { valid: errors.length === 0, errors };
}

// ═════════════════════════════════════════════════════════════════════════════
// ТЕСТИ
// ═════════════════════════════════════════════════════════════════════════════

describe('formatMatchScore', () => {
  it('повертає "vs" коли рахунок відсутній', () => {
    expect(formatMatchScore(null, null)).toBe('vs');
  });

  it('повертає "vs" коли один рахунок відсутній', () => {
    expect(formatMatchScore(1, null)).toBe('vs');
    expect(formatMatchScore(null, 0)).toBe('vs');
  });

  it('форматує нульовий рахунок', () => {
    expect(formatMatchScore(0, 0)).toBe('0 : 0');
  });

  it('форматує рахунок з різними значеннями', () => {
    expect(formatMatchScore(3, 1)).toBe('3 : 1');
    expect(formatMatchScore(0, 4)).toBe('0 : 4');
    expect(formatMatchScore(10, 0)).toBe('10 : 0');
  });
});

describe('getMatchStatusLabel', () => {
  it('повертає "Заплановано" для SCHEDULED', () => {
    expect(getMatchStatusLabel('SCHEDULED')).toBe('Заплановано');
  });

  it('повертає хвилину для LIVE зі значенням minute', () => {
    expect(getMatchStatusLabel('LIVE', 45)).toBe("45'");
    expect(getMatchStatusLabel('LIVE', 90)).toBe("90'");
  });

  it('повертає "LIVE" якщо хвилина відсутня', () => {
    expect(getMatchStatusLabel('LIVE', null)).toBe('LIVE');
    expect(getMatchStatusLabel('LIVE')).toBe('LIVE');
  });

  it('повертає правильні мітки для всіх статусів', () => {
    expect(getMatchStatusLabel('HALFTIME')).toBe('Перерва');
    expect(getMatchStatusLabel('FINISHED')).toBe('Завершено');
    expect(getMatchStatusLabel('CANCELLED')).toBe('Скасовано');
    expect(getMatchStatusLabel('POSTPONED')).toBe('Відкладено');
  });
});

describe('calculatePoints', () => {
  it('рахує очки за виграш (3 очки)', () => {
    expect(calculatePoints(1, 0)).toBe(3);
    expect(calculatePoints(5, 0)).toBe(15);
  });

  it('рахує очки за нічию (1 очко)', () => {
    expect(calculatePoints(0, 1)).toBe(1);
    expect(calculatePoints(0, 3)).toBe(3);
  });

  it('рахує комбінацію виграшів і нічиїх', () => {
    expect(calculatePoints(10, 5)).toBe(35);  // 10*3 + 5*1
    expect(calculatePoints(3, 2)).toBe(11);   // 3*3 + 2*1
  });

  it('повертає 0 за нульовий результат', () => {
    expect(calculatePoints(0, 0)).toBe(0);
  });

  it('кидає помилку при від\'ємних значеннях', () => {
    expect(() => calculatePoints(-1, 0)).toThrow('Wins and draws cannot be negative');
    expect(() => calculatePoints(0, -1)).toThrow('Wins and draws cannot be negative');
  });
});

describe('calculateGoalDifference', () => {
  it('обчислює додатну різницю голів', () => {
    expect(calculateGoalDifference(10, 5)).toBe(5);
  });

  it('обчислює від\'ємну різницю голів', () => {
    expect(calculateGoalDifference(2, 7)).toBe(-5);
  });

  it('повертає 0 при рівних голах', () => {
    expect(calculateGoalDifference(3, 3)).toBe(0);
  });
});

describe('sortLeagueStandings', () => {
  const mockTeams: TeamResult[] = [
    { teamId: 'team-c', wins: 3, draws: 0, losses: 2, goalsFor: 8,  goalsAgainst: 7 },
    { teamId: 'team-a', wins: 5, draws: 1, losses: 0, goalsFor: 15, goalsAgainst: 4 },
    { teamId: 'team-b', wins: 4, draws: 0, losses: 2, goalsFor: 10, goalsAgainst: 5 },
  ];

  it('сортує команди за кількістю очок (спадання)', () => {
    const sorted = sortLeagueStandings(mockTeams);
    // team-a: 16 очок, team-b: 12, team-c: 9
    expect(sorted[0].teamId).toBe('team-a');
    expect(sorted[1].teamId).toBe('team-b');
    expect(sorted[2].teamId).toBe('team-c');
  });

  it('не змінює оригінальний масив (immutable sort)', () => {
    const original = [...mockTeams];
    sortLeagueStandings(mockTeams);
    expect(mockTeams).toEqual(original);
  });

  it('сортує за різницею голів при рівних очках', () => {
    const equalPoints: TeamResult[] = [
      { teamId: 'team-x', wins: 3, draws: 0, losses: 2, goalsFor: 8, goalsAgainst: 8 }, // GD=0
      { teamId: 'team-y', wins: 3, draws: 0, losses: 2, goalsFor: 10, goalsAgainst: 7 }, // GD=+3
    ];
    const sorted = sortLeagueStandings(equalPoints);
    expect(sorted[0].teamId).toBe('team-y');
  });

  it('повертає порожній масив для порожнього вводу', () => {
    expect(sortLeagueStandings([])).toEqual([]);
  });
});

describe('filterMatchesBySport', () => {
  const matches = [
    { id: '1', sport: 'FOOTBALL' as Sport, title: 'Match 1' },
    { id: '2', sport: 'BASKETBALL' as Sport, title: 'Match 2' },
    { id: '3', sport: 'FOOTBALL' as Sport, title: 'Match 3' },
    { id: '4', sport: 'TENNIS' as Sport, title: 'Match 4' },
  ];

  it('фільтрує футбольні матчі', () => {
    const result = filterMatchesBySport(matches, 'FOOTBALL');
    expect(result).toHaveLength(2);
    expect(result.every(m => m.sport === 'FOOTBALL')).toBe(true);
  });

  it('повертає порожній масив якщо немає матчів вибраного виду спорту', () => {
    const result = filterMatchesBySport(matches, 'HOCKEY');
    expect(result).toHaveLength(0);
    expect(result).toEqual([]);
  });

  it('повертає один матч для тенісу', () => {
    const result = filterMatchesBySport(matches, 'TENNIS');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('4');
  });

  it('не мутує оригінальний масив', () => {
    const originalLength = matches.length;
    filterMatchesBySport(matches, 'FOOTBALL');
    expect(matches).toHaveLength(originalLength);
  });
});

describe('validateMatchData', () => {
  const validData: MatchData = {
    homeTeamId: 'team-1',
    awayTeamId: 'team-2',
    leagueId: 'league-1',
    startTime: new Date(Date.now() + 1000 * 60 * 60 * 24), // завтра
    sport: 'FOOTBALL',
  };

  it('приймає валідні дані матчу', () => {
    const result = validateMatchData(validData);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('відхиляє дані без homeTeamId', () => {
    const { homeTeamId, ...rest } = validData;
    const result = validateMatchData(rest);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('homeTeamId is required');
  });

  it('відхиляє дані без awayTeamId', () => {
    const { awayTeamId, ...rest } = validData;
    const result = validateMatchData(rest);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('awayTeamId is required');
  });

  it('відхиляє матч де обидві команди однакові', () => {
    const result = validateMatchData({ ...validData, awayTeamId: 'team-1' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('homeTeamId and awayTeamId must be different');
  });

  it('накопичує кілька помилок одночасно', () => {
    const result = validateMatchData({});
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });
});
