// Centralized mock match detail data for demo purposes
// In production this comes from the DB via getMatchSchedule + match.findUnique

export interface MockMatchDetail {
  id: string;
  status: "LIVE" | "FINISHED" | "SCHEDULED";
  minute?: number;
  startTime: string;
  round?: string;
  venue?: string;
  attendance?: number;
  referee?: string;
  sportType: string;
  homeTeam: { id: string; name: string; shortName: string; logo?: string; color: string };
  awayTeam: { id: string; name: string; shortName: string; logo?: string; color: string };
  homeScore: number | null;
  awayScore: number | null;
  league: { id: string; name: string; country: string; flag: string };
  season: string;

  // Stats
  stats: {
    label: string;
    home: number | string;
    away: number | string;
    homePercent?: number; // 0-100
  }[];

  // Events timeline
  events: {
    id: string;
    minute: number;
    type: "GOAL" | "OWN_GOAL" | "YELLOW_CARD" | "RED_CARD" | "SUBSTITUTION" | "PENALTY_SCORED";
    team: "HOME" | "AWAY";
    playerName: string;
    player2Name?: string; // assist or subbed in
  }[];

  // H2H — previous meetings between these two
  h2h: {
    date: string;
    homeTeam: string;
    awayTeam: string;
    homeScore: number;
    awayScore: number;
    competition: string;
  }[];

  // Standings
  standings: {
    position: number;
    team: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    gd: number;
    points: number;
    form: string;
    isHighlighted?: boolean;
  }[];

  // Win probability
  prediction: {
    homeWinChance: number;   // e.g. 58
    drawChance: number;      // e.g. 22
    awayWinChance: number;   // e.g. 20
    dominantTeam: "home" | "away" | "equal";
    dominanceLabel: string;  // e.g. "Домінант: Реал Мадрид"
    tip: string;             // Short expert tip text
  };
}

// ─── Sample matches (keyed by ID from leaguesData) ─────────────────
export const mockMatchDetails: Record<string, MockMatchDetail> = {
  m1: {
    id: "m1", status: "LIVE", minute: 56,
    startTime: "2026-05-30T17:00:00Z",
    round: "Тур 33", venue: "Туrf Moor", attendance: 21000, referee: "А. Тейлор",
    sportType: "FOOTBALL",
    homeTeam: { id: "burnley", name: "Бернлі", shortName: "BUR", color: "#6B2737" },
    awayTeam: { id: "manchester-city", name: "Манчестер Сіті", shortName: "MCI", color: "#6CABDD" },
    homeScore: 0, awayScore: 1,
    league: { id: "epl", name: "Прем'єр-ліга", country: "Англія", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
    season: "2025/26",
    stats: [
      { label: "Удари", home: 4, away: 14, homePercent: 22 },
      { label: "Удари в ціль", home: 1, away: 7, homePercent: 13 },
      { label: "Володіння м'ячем", home: "32%", away: "68%", homePercent: 32 },
      { label: "Кутові", home: 2, away: 8, homePercent: 20 },
      { label: "Фоли", home: 11, away: 7, homePercent: 61 },
      { label: "Жовті картки", home: 2, away: 1, homePercent: 67 },
      { label: "Передачі", home: 187, away: 401, homePercent: 32 },
      { label: "Точність передач", home: "73%", away: "91%", homePercent: 44 },
    ],
    events: [
      { id: "e1", minute: 23, type: "GOAL", team: "AWAY", playerName: "Е. Гааланд", player2Name: "К. Де Брюйне" },
      { id: "e2", minute: 41, type: "YELLOW_CARD", team: "HOME", playerName: "Д. Фостер" },
      { id: "e3", minute: 48, type: "YELLOW_CARD", team: "AWAY", playerName: "Р. Діас" },
    ],
    h2h: [
      { date: "2025-12-05", homeTeam: "Манчестер Сіті", awayTeam: "Бернлі", homeScore: 3, awayScore: 1, competition: "АПЛ" },
      { date: "2023-08-11", homeTeam: "Бернлі", awayTeam: "Манчестер Сіті", homeScore: 0, awayScore: 3, competition: "АПЛ" },
      { date: "2022-04-06", homeTeam: "Манчестер Сіті", awayTeam: "Бернлі", homeScore: 2, awayScore: 0, competition: "АПЛ" },
      { date: "2021-12-18", homeTeam: "Манчестер Сіті", awayTeam: "Бернлі", homeScore: 1, awayScore: 0, competition: "АПЛ" },
      { date: "2021-09-18", homeTeam: "Бернлі", awayTeam: "Манчестер Сіті", homeScore: 0, awayScore: 2, competition: "АПЛ" },
    ],
    standings: [
      { position: 1, team: "Манчестер Сіті", played: 33, won: 24, drawn: 4, lost: 5, gd: 55, points: 76, form: "WWWDW", isHighlighted: true },
      { position: 2, team: "Арсенал", played: 33, won: 23, drawn: 5, lost: 5, gd: 47, points: 74, form: "WWLDW" },
      { position: 3, team: "Ліверпуль", played: 33, won: 22, drawn: 6, lost: 5, gd: 41, points: 72, form: "WWWWL" },
      { position: 4, team: "Астон Вілла", played: 33, won: 18, drawn: 5, lost: 10, gd: 24, points: 59, form: "WDWLW" },
      { position: 17, team: "Бернлі", played: 33, won: 5, drawn: 6, lost: 22, gd: -43, points: 21, form: "LLLLL", isHighlighted: true },
    ],
    prediction: {
      homeWinChance: 6, drawChance: 18, awayWinChance: 76,
      dominantTeam: "away", dominanceLabel: "Домінант: Манчестер Сіті",
      tip: "Манчестер Сіті значно перевершує суперника за всіма показниками. Очікуємо впевнену перемогу гостей.",
    },
  },

  m5: {
    id: "m5", status: "LIVE", minute: 78,
    startTime: "2026-05-30T18:00:00Z",
    round: "Тур 32", venue: "Сантьяго Бернабеу", attendance: 81044, referee: "М. Оливер",
    sportType: "FOOTBALL",
    homeTeam: { id: "real-madrid", name: "Реал Мадрид", shortName: "RMA", color: "#FEBE10" },
    awayTeam: { id: "barcelona", name: "Барселона", shortName: "FCB", color: "#A50044" },
    homeScore: 2, awayScore: 2,
    league: { id: "laliga", name: "Ла Ліга", country: "Іспанія", flag: "🇪🇸" },
    season: "2025/26",
    stats: [
      { label: "Удари", home: 12, away: 11, homePercent: 52 },
      { label: "Удари в ціль", home: 5, away: 4, homePercent: 56 },
      { label: "Володіння м'ячем", home: "48%", away: "52%", homePercent: 48 },
      { label: "Кутові", home: 5, away: 6, homePercent: 45 },
      { label: "Фоли", home: 14, away: 13, homePercent: 52 },
      { label: "Жовті картки", home: 3, away: 2, homePercent: 60 },
      { label: "Передачі", home: 312, away: 341, homePercent: 48 },
      { label: "Точність передач", home: "84%", away: "87%", homePercent: 49 },
    ],
    events: [
      { id: "e1", minute: 14, type: "GOAL", team: "HOME", playerName: "Р. Беллінгем", player2Name: "В. Мбаппе" },
      { id: "e2", minute: 29, type: "GOAL", team: "AWAY", playerName: "Р. Ямаль", player2Name: "Р. Педрі" },
      { id: "e3", minute: 37, type: "YELLOW_CARD", team: "HOME", playerName: "Т. Кроос" },
      { id: "e4", minute: 51, type: "GOAL", team: "AWAY", playerName: "Р. Леванський", player2Name: "Ф. де Йонг" },
      { id: "e5", minute: 68, type: "GOAL", team: "HOME", playerName: "В. Мбаппе", player2Name: "В. Джуд" },
      { id: "e6", minute: 73, type: "YELLOW_CARD", team: "AWAY", playerName: "Р. Педрі" },
    ],
    h2h: [
      { date: "2025-10-26", homeTeam: "Барселона", awayTeam: "Реал Мадрид", homeScore: 1, awayScore: 2, competition: "Ла Ліга" },
      { date: "2025-02-11", homeTeam: "Реал Мадрид", awayTeam: "Барселона", homeScore: 2, awayScore: 1, competition: "Суперкубок" },
      { date: "2024-04-21", homeTeam: "Реал Мадрид", awayTeam: "Барселона", homeScore: 3, awayScore: 2, competition: "Ла Ліга" },
      { date: "2024-01-14", homeTeam: "Барселона", awayTeam: "Реал Мадрид", homeScore: 1, awayScore: 4, competition: "Суперкубок" },
      { date: "2023-10-28", homeTeam: "Барселона", awayTeam: "Реал Мадрид", homeScore: 2, awayScore: 1, competition: "Ла Ліга" },
    ],
    standings: [
      { position: 1, team: "Реал Мадрид", played: 32, won: 22, drawn: 5, lost: 5, gd: 48, points: 71, form: "WWDWW", isHighlighted: true },
      { position: 2, team: "Барселона", played: 32, won: 21, drawn: 5, lost: 6, gd: 43, points: 68, form: "WWWDL", isHighlighted: true },
      { position: 3, team: "Атлетіко Мадрид", played: 32, won: 20, drawn: 6, lost: 6, gd: 30, points: 66, form: "DWWWW" },
      { position: 4, team: "Вільяреал", played: 32, won: 16, drawn: 7, lost: 9, gd: 15, points: 55, form: "LWDWW" },
    ],
    prediction: {
      homeWinChance: 38, drawChance: 30, awayWinChance: 32,
      dominantTeam: "equal", dominanceLabel: "Рівні суперники",
      tip: "Ель Класіко завжди непередбачуваний. Обидві команди мають схожі шанси — очікуємо видовищний матч до останнього свистка.",
    },
  },

  m11: {
    id: "m11", status: "LIVE", minute: 67,
    startTime: "2026-05-30T16:00:00Z",
    round: "Тур 29", venue: "Метаіст Арена, Харків", attendance: 35000, referee: "О. Петров",
    sportType: "FOOTBALL",
    homeTeam: { id: "shakhtar", name: "Шахтар Донецьк", shortName: "SHA", color: "#F7941D" },
    awayTeam: { id: "dynamo", name: "Динамо Київ", shortName: "DYN", color: "#005BBB" },
    homeScore: 1, awayScore: 1,
    league: { id: "upl", name: "УПЛ", country: "Україна", flag: "🇺🇦" },
    season: "2025/26",
    stats: [
      { label: "Удари", home: 9, away: 8, homePercent: 53 },
      { label: "Удари в ціль", home: 3, away: 3, homePercent: 50 },
      { label: "Володіння м'ячем", home: "54%", away: "46%", homePercent: 54 },
      { label: "Кутові", home: 4, away: 3, homePercent: 57 },
      { label: "Фоли", home: 9, away: 11, homePercent: 45 },
      { label: "Жовті картки", home: 1, away: 2, homePercent: 33 },
      { label: "Передачі", home: 298, away: 251, homePercent: 54 },
      { label: "Точність передач", home: "88%", away: "84%", homePercent: 51 },
    ],
    events: [
      { id: "e1", minute: 24, type: "GOAL", team: "HOME", playerName: "К. Судаков", player2Name: "Д. Зінченко" },
      { id: "e2", minute: 49, type: "GOAL", team: "AWAY", playerName: "В. Буяльський", player2Name: "О. Цаплій" },
      { id: "e3", minute: 61, type: "YELLOW_CARD", team: "HOME", playerName: "М. Матвієнко" },
      { id: "e4", minute: 63, type: "YELLOW_CARD", team: "AWAY", playerName: "С. Сидорчук" },
    ],
    h2h: [
      { date: "2025-11-10", homeTeam: "Динамо Київ", awayTeam: "Шахтар Донецьк", homeScore: 0, awayScore: 2, competition: "УПЛ" },
      { date: "2025-03-15", homeTeam: "Шахтар Донецьк", awayTeam: "Динамо Київ", homeScore: 1, awayScore: 0, competition: "УПЛ" },
      { date: "2024-11-12", homeTeam: "Динамо Київ", awayTeam: "Шахтар Донецьк", homeScore: 1, awayScore: 1, competition: "УПЛ" },
      { date: "2024-04-07", homeTeam: "Шахтар Донецьк", awayTeam: "Динамо Київ", homeScore: 2, awayScore: 1, competition: "УПЛ" },
      { date: "2023-12-03", homeTeam: "Динамо Київ", awayTeam: "Шахтар Донецьк", homeScore: 0, awayScore: 0, competition: "УПЛ" },
    ],
    standings: [
      { position: 1, team: "Шахтар Донецьк", played: 29, won: 20, drawn: 4, lost: 5, gd: 38, points: 64, form: "WWWDW", isHighlighted: true },
      { position: 2, team: "Динамо Київ", played: 29, won: 19, drawn: 5, lost: 5, gd: 29, points: 62, form: "WDWWL", isHighlighted: true },
      { position: 3, team: "Металіст 1925", played: 29, won: 14, drawn: 6, lost: 9, gd: 14, points: 48, form: "LWDWW" },
      { position: 4, team: "Ворскла Полтава", played: 29, won: 12, drawn: 7, lost: 10, gd: 8, points: 43, form: "DWLWW" },
    ],
    prediction: {
      homeWinChance: 44, drawChance: 28, awayWinChance: 28,
      dominantTeam: "home", dominanceLabel: "Незначна перевага: Шахтар",
      tip: "Шахтар має незначну перевагу вдома. Матч обіцяє бути конкурентним — обидва клуби у відмінній формі.",
    },
  },
};

export function getMockMatchDetail(id: string): MockMatchDetail | null {
  return mockMatchDetails[id] ?? null;
}
