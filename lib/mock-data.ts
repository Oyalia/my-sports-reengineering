export type MatchStatus = "live" | "finished" | "scheduled" | "halftime";

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo?: string;
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  minute?: number;
  time?: string; // for scheduled
  isLiveHighlight?: boolean;
}

export interface League {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  flag: string;
  pinned?: boolean;
  matches: Match[];
}

export const pinnedLeagues = [
  { id: "epl", name: "Прем'єр-ліга", country: "Англія", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { id: "laliga", name: "Ла Ліга", country: "Іспанія", flag: "🇪🇸" },
  { id: "seriea", name: "Серія A", country: "Італія", flag: "🇮🇹" },
  { id: "bundesliga", name: "Бундесліга", country: "Німеччина", flag: "🇩🇪" },
  { id: "upl", name: "Прем'єр-ліга", country: "Україна", flag: "🇺🇦" },
  { id: "ukraineFirst", name: "Перша ліга", country: "Україна", flag: "🇺🇦" },
  { id: "ukraineSecond", name: "Друга ліга", country: "Україна", flag: "🇺🇦" },
  { id: "ligue1", name: "Ліга 1", country: "Франція", flag: "🇫🇷" },
  { id: "euro", name: "Євро", country: "UEFA", flag: "🇪🇺" },
  { id: "ucl", name: "Ліга чемпіонів", country: "UEFA", flag: "🇪🇺" },
  { id: "uel", name: "Ліга Європи", country: "UEFA", flag: "🇪🇺" },
  { id: "uecl", name: "Ліга конференцій", country: "UEFA", flag: "🇪🇺" },
  { id: "unl", name: "Ліга Націй УЄФА", country: "UEFA", flag: "🇪🇺" },
];

export const sportsMenu = [
  { id: "favorites", label: "ОБРАНЕ", icon: "star", count: 0 },
  { id: "football", label: "ФУТБОЛ", icon: "football" },
  { id: "basketball", label: "БАСКЕТБОЛ", icon: "basketball" },
  { id: "tennis", label: "ТЕНІС", icon: "tennis" },
  { id: "hockey", label: "ХОКЕЙ", icon: "hockey" },
  { id: "volleyball", label: "ВОЛЕЙБОЛ", icon: "volleyball" },
  { id: "handball", label: "ГАНДБОЛ", icon: "handball" },
  { id: "snooker", label: "СНУКЕР", icon: "snooker" },
  { id: "more", label: "БІЛЬШЕ", icon: "more" },
];

export const leaguesData: League[] = [
  {
    id: "epl",
    name: "Прем'єр-ліга",
    country: "Англія",
    countryCode: "GB-ENG",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    pinned: true,
    matches: [
      {
        id: "m1",
        homeTeam: { id: "bur", name: "Бернлі", shortName: "BUR" },
        awayTeam: { id: "mci", name: "Манчестер Сіті", shortName: "MCI" },
        homeScore: 0,
        awayScore: 1,
        status: "live",
        minute: 56,
        isLiveHighlight: true,
      },
      {
        id: "m2",
        homeTeam: { id: "bou", name: "Борнмут", shortName: "BOU" },
        awayTeam: { id: "lee", name: "Лідс", shortName: "LEE" },
        homeScore: 0,
        awayScore: 0,
        status: "live",
        minute: 56,
      },
      {
        id: "m3",
        homeTeam: { id: "ars", name: "Арсенал", shortName: "ARS" },
        awayTeam: { id: "che", name: "Челсі", shortName: "CHE" },
        homeScore: 2,
        awayScore: 1,
        status: "finished",
      },
      {
        id: "m4",
        homeTeam: { id: "lfc", name: "Ліверпуль", shortName: "LFC" },
        awayTeam: { id: "mun", name: "Манчестер Юнайтед", shortName: "MUN" },
        homeScore: null,
        awayScore: null,
        status: "scheduled",
        time: "20:45",
      },
    ],
  },
  {
    id: "laliga",
    name: "Ла Ліга",
    country: "Іспанія",
    countryCode: "ES",
    flag: "🇪🇸",
    pinned: true,
    matches: [
      {
        id: "m5",
        homeTeam: { id: "rma", name: "Реал Мадрид", shortName: "RMA" },
        awayTeam: { id: "fcb", name: "Барселона", shortName: "FCB" },
        homeScore: 2,
        awayScore: 2,
        status: "live",
        minute: 78,
        isLiveHighlight: true,
      },
      {
        id: "m6",
        homeTeam: { id: "atm", name: "Атлетіко Мадрид", shortName: "ATM" },
        awayTeam: { id: "sev", name: "Севілья", shortName: "SEV" },
        homeScore: 1,
        awayScore: 0,
        status: "finished",
      },
      {
        id: "m7",
        homeTeam: { id: "vil", name: "Вільяреал", shortName: "VIL" },
        awayTeam: { id: "bet", name: "Реал Бетіс", shortName: "BET" },
        homeScore: null,
        awayScore: null,
        status: "scheduled",
        time: "22:00",
      },
    ],
  },
  {
    id: "ucl",
    name: "Ліга чемпіонів",
    country: "UEFA",
    countryCode: "EU",
    flag: "⭐",
    pinned: true,
    matches: [
      {
        id: "m8",
        homeTeam: { id: "psg", name: "ПСЖ", shortName: "PSG" },
        awayTeam: { id: "bay", name: "Баварія", shortName: "BAY" },
        homeScore: 1,
        awayScore: 3,
        status: "finished",
      },
      {
        id: "m9",
        homeTeam: { id: "int", name: "Інтер", shortName: "INT" },
        awayTeam: { id: "mci2", name: "Манчестер Сіті", shortName: "MCI" },
        homeScore: 0,
        awayScore: 0,
        status: "live",
        minute: 34,
      },
      {
        id: "m10",
        homeTeam: { id: "dor", name: "Боруссія Дортмунд", shortName: "DOR" },
        awayTeam: { id: "mad", name: "Реал Мадрид", shortName: "RMA" },
        homeScore: null,
        awayScore: null,
        status: "scheduled",
        time: "21:00",
      },
    ],
  },
  {
    id: "upl",
    name: "Прем'єр-ліга",
    country: "Україна",
    countryCode: "UA",
    flag: "🇺🇦",
    pinned: true,
    matches: [
      {
        id: "m11",
        homeTeam: { id: "sha", name: "Шахтар Донецьк", shortName: "SHA" },
        awayTeam: { id: "dyn", name: "Динамо Київ", shortName: "DYN" },
        homeScore: 1,
        awayScore: 1,
        status: "live",
        minute: 67,
        isLiveHighlight: true,
      },
      {
        id: "m12",
        homeTeam: { id: "met", name: "Металіст 1925", shortName: "MET" },
        awayTeam: { id: "vor", name: "Ворскла Полтава", shortName: "VOR" },
        homeScore: 2,
        awayScore: 0,
        status: "finished",
      },
    ],
  },
  {
    id: "bundesliga",
    name: "Бундесліга",
    country: "Німеччина",
    countryCode: "DE",
    flag: "🇩🇪",
    pinned: false,
    matches: [
      {
        id: "m13",
        homeTeam: { id: "bvb", name: "Боруссія Дортмунд", shortName: "BVB" },
        awayTeam: { id: "rbl", name: "РБ Лейпциг", shortName: "RBL" },
        homeScore: 2,
        awayScore: 1,
        status: "live",
        minute: 45,
      },
      {
        id: "m14",
        homeTeam: { id: "fcbay", name: "Баварія", shortName: "BAY" },
        awayTeam: { id: "bayer", name: "Баєр Леверкузен", shortName: "B04" },
        homeScore: null,
        awayScore: null,
        status: "scheduled",
        time: "19:30",
      },
    ],
  },
];
