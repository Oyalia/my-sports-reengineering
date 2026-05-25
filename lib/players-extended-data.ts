export interface PlayerAttribute {
  // Football
  pace?: number; shooting?: number; passing?: number;
  dribbling?: number; defending?: number; physical?: number;
  // Basketball
  speed?: number; dunking?: number; shooting3pt?: number;
  ballHandling?: number; iqRating?: number;
  // Tennis
  serve?: number; forehand?: number; backhand?: number;
  mental?: number;
  // F1
  consistency?: number; aggression?: number; skill?: number;
}

export interface TransferRecord {
  season: string; from: string; to: string; fee: string; date: string;
}

export interface CareerSeasonStat {
  season: string; club: string; competition: string;
  apps: number; goals?: number; assists?: number;
  points?: number; rebounds?: number; rating?: number;
}

export interface ExtendedPlayerData {
  image?: string;
  overallRating?: number;
  attributes?: PlayerAttribute;
  transferHistory?: TransferRecord[];
  careerStats?: CareerSeasonStat[];
  achievements?: string[];
  preferredFoot?: string;
  weakFoot?: number;
  skillMoves?: number;
  bio?: string;
}

export const EXTENDED_PLAYERS: Record<string, ExtendedPlayerData> = {

  "erling-haaland": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Erling_Haaland_2023.jpg/400px-Erling_Haaland_2023.jpg",
    overallRating: 91,
    attributes: { pace: 89, shooting: 94, passing: 65, dribbling: 81, defending: 45, physical: 88 },
    preferredFoot: "Ліва", weakFoot: 3, skillMoves: 3,
    transferHistory: [
      { season: "2022/23", from: "Borussia Dortmund", to: "Manchester City", fee: "€60M", date: "01.07.2022" },
      { season: "2019/20", from: "RB Salzburg", to: "Borussia Dortmund", fee: "€20M", date: "01.01.2020" },
      { season: "2019/20", from: "Molde FK", to: "RB Salzburg", fee: "€3M", date: "01.07.2019" },
    ],
    careerStats: [
      { season: "2024/25", club: "Manchester City", competition: "Premier League", apps: 28, goals: 27, assists: 5 },
      { season: "2023/24", club: "Manchester City", competition: "Premier League", apps: 31, goals: 27, assists: 5 },
      { season: "2022/23", club: "Manchester City", competition: "Premier League", apps: 35, goals: 36, assists: 8 },
      { season: "2021/22", club: "Borussia Dortmund", competition: "Bundesliga", apps: 24, goals: 22, assists: 4 },
      { season: "2020/21", club: "Borussia Dortmund", competition: "Bundesliga", apps: 28, goals: 27, assists: 6 },
      { season: "2019/20", club: "RB Salzburg", competition: "Bundesliga Austria", apps: 16, goals: 16, assists: 9 },
    ],
    achievements: [
      "Чемпіон АПЛ 2023, 2024", "Переможець Ліги Чемпіонів 2023",
      "Золота бутса АПЛ 2022/23 (36 голів — рекорд)", "Найкращий гравець АПЛ 2022/23",
    ],
  },

  "kylian-mbappe": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Kylian_Mbapp%C3%A9_2018.jpg/400px-Kylian_Mbapp%C3%A9_2018.jpg",
    overallRating: 93,
    attributes: { pace: 97, shooting: 89, passing: 80, dribbling: 92, defending: 36, physical: 76 },
    preferredFoot: "Права", weakFoot: 4, skillMoves: 5,
    transferHistory: [
      { season: "2024/25", from: "Paris Saint-Germain", to: "Real Madrid", fee: "Вільний", date: "01.07.2024" },
      { season: "2017/18", from: "Monaco", to: "Paris Saint-Germain", fee: "€180M", date: "01.07.2018" },
    ],
    careerStats: [
      { season: "2024/25", club: "Real Madrid", competition: "La Liga", apps: 29, goals: 22, assists: 9 },
      { season: "2023/24", club: "Paris Saint-Germain", competition: "Ligue 1", apps: 29, goals: 27, assists: 7 },
      { season: "2022/23", club: "Paris Saint-Germain", competition: "Ligue 1", apps: 34, goals: 29, assists: 5 },
      { season: "2021/22", club: "Paris Saint-Germain", competition: "Ligue 1", apps: 35, goals: 28, assists: 17 },
    ],
    achievements: [
      "Чемпіон світу 2018 (Франція)", "Найкращий молодий гравець ЧС 2018",
      "Чемпіон Ліги 1 (5 разів)", "Топ-бомбардир Ліги 1 (5 разів)",
    ],
  },

  "mohamed-salah": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Mohamed_Salah_2022_%28cropped%29.jpg/400px-Mohamed_Salah_2022_%28cropped%29.jpg",
    overallRating: 89,
    attributes: { pace: 92, shooting: 87, passing: 78, dribbling: 90, defending: 45, physical: 68 },
    preferredFoot: "Ліва", weakFoot: 3, skillMoves: 4,
    transferHistory: [
      { season: "2017/18", from: "AS Roma", to: "Liverpool", fee: "€42M", date: "01.07.2017" },
      { season: "2015/16", from: "Chelsea", to: "AS Roma", fee: "€15M", date: "01.07.2015" },
    ],
    careerStats: [
      { season: "2024/25", club: "Liverpool", competition: "Premier League", apps: 31, goals: 19, assists: 13 },
      { season: "2023/24", club: "Liverpool", competition: "Premier League", apps: 32, goals: 18, assists: 10 },
      { season: "2022/23", club: "Liverpool", competition: "Premier League", apps: 32, goals: 19, assists: 12 },
      { season: "2017/18", club: "Liverpool", competition: "Premier League", apps: 36, goals: 32, assists: 12 },
    ],
    achievements: [
      "Переможець ЛЧ 2019", "Чемпіон АПЛ 2020", "Золота бутса АПЛ (3 рази)",
      "Найкращий гравець Африки (4 рази)",
    ],
  },

  "kevin-de-bruyne": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Kevin_De_Bruyne_2018_FIFA.jpg/400px-Kevin_De_Bruyne_2018_FIFA.jpg",
    overallRating: 91,
    attributes: { pace: 76, shooting: 82, passing: 96, dribbling: 87, defending: 64, physical: 78 },
    preferredFoot: "Права", weakFoot: 5, skillMoves: 4,
    transferHistory: [
      { season: "2015/16", from: "VfL Wolfsburg", to: "Manchester City", fee: "€76M", date: "01.07.2015" },
      { season: "2012/13", from: "Chelsea", to: "VfL Wolfsburg", fee: "€18M", date: "01.07.2014" },
    ],
    careerStats: [
      { season: "2024/25", club: "Manchester City", competition: "Premier League", apps: 20, goals: 4, assists: 15 },
      { season: "2023/24", club: "Manchester City", competition: "Premier League", apps: 18, goals: 3, assists: 10 },
      { season: "2022/23", club: "Manchester City", competition: "Premier League", apps: 32, goals: 7, assists: 16 },
    ],
    achievements: [
      "Чемпіон АПЛ (6 разів)", "Переможець ЛЧ 2023",
      "Найкращий гравець АПЛ 2020", "Срібло ЧС 2018 (Бельгія)",
    ],
  },

  "vinicius-junior": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Vinicius_Jr_2022_WC.jpg/400px-Vinicius_Jr_2022_WC.jpg",
    overallRating: 91,
    attributes: { pace: 95, shooting: 81, passing: 76, dribbling: 95, defending: 29, physical: 72 },
    preferredFoot: "Права", weakFoot: 3, skillMoves: 5,
    transferHistory: [
      { season: "2018/19", from: "Flamengo", to: "Real Madrid", fee: "€45M", date: "01.07.2018" },
    ],
    careerStats: [
      { season: "2024/25", club: "Real Madrid", competition: "La Liga", apps: 27, goals: 16, assists: 11 },
      { season: "2023/24", club: "Real Madrid", competition: "La Liga", apps: 35, goals: 24, assists: 11 },
      { season: "2022/23", club: "Real Madrid", competition: "La Liga", apps: 29, goals: 23, assists: 8 },
    ],
    achievements: [
      "Переможець ЛЧ 2022, 2024", "Чемпіон Іспанії (2022, 2024)",
      "Золотий м'яч 2024", "Срібло ЧС 2022 (Бразилія)",
    ],
  },

  "luka-modric": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Luka_Modric_2021.jpg/400px-Luka_Modric_2021.jpg",
    overallRating: 87,
    attributes: { pace: 74, shooting: 73, passing: 91, dribbling: 89, defending: 72, physical: 66 },
    preferredFoot: "Права", weakFoot: 4, skillMoves: 4,
    transferHistory: [
      { season: "2012/13", from: "Tottenham Hotspur", to: "Real Madrid", fee: "€35M", date: "01.07.2012" },
      { season: "2008/09", from: "Dinamo Zagreb", to: "Tottenham Hotspur", fee: "€21M", date: "01.07.2008" },
    ],
    careerStats: [
      { season: "2024/25", club: "Real Madrid", competition: "La Liga", apps: 22, goals: 3, assists: 7 },
      { season: "2023/24", club: "Real Madrid", competition: "La Liga", apps: 26, goals: 5, assists: 8 },
      { season: "2022/23", club: "Real Madrid", competition: "La Liga", apps: 38, goals: 6, assists: 8 },
    ],
    achievements: [
      "Золотий м'яч 2018", "Переможець ЛЧ (6 разів)", "Срібло ЧС 2018 (Хорватія)",
      "Найкращий гравець ЧС 2018",
    ],
  },

  "lebron-james": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/LeBron_James_-_51959213161.jpg/400px-LeBron_James_-_51959213161.jpg",
    overallRating: 96,
    attributes: { speed: 88, dunking: 87, shooting3pt: 74, ballHandling: 92, iqRating: 99 },
    transferHistory: [
      { season: "2018/19", from: "Cleveland Cavaliers", to: "Los Angeles Lakers", fee: "Контракт $154M", date: "01.07.2018" },
      { season: "2014/15", from: "Miami Heat", to: "Cleveland Cavaliers", fee: "Вільний", date: "01.07.2014" },
      { season: "2010/11", from: "Cleveland Cavaliers", to: "Miami Heat", fee: "Вільний", date: "01.07.2010" },
    ],
    careerStats: [
      { season: "2024/25", club: "LA Lakers", competition: "NBA", apps: 55, goals: 0, assists: 0, points: 24, rebounds: 8 },
      { season: "2023/24", club: "LA Lakers", competition: "NBA", apps: 71, goals: 0, assists: 0, points: 25, rebounds: 7 },
      { season: "2022/23", club: "LA Lakers", competition: "NBA", apps: 55, goals: 0, assists: 0, points: 28, rebounds: 8 },
    ],
    achievements: [
      "Чемпіон NBA (4 рази — 2012, 2013, 2016, 2020)", "MVP Finals (4 рази)",
      "Рекордсмен NBA за набраними очками", "MVP сезону (4 рази)",
    ],
  },

  "stephen-curry": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Stephen_Curry_at_2022_NBA_Finals_%28cropped%29.jpg/400px-Stephen_Curry_at_2022_NBA_Finals_%28cropped%29.jpg",
    overallRating: 95,
    attributes: { speed: 85, dunking: 48, shooting3pt: 99, ballHandling: 96, iqRating: 95 },
    transferHistory: [
      { season: "2009/10", from: "Davidson College", to: "Golden State Warriors", fee: "Драфт #7", date: "01.07.2009" },
    ],
    careerStats: [
      { season: "2024/25", club: "Golden State Warriors", competition: "NBA", apps: 52, goals: 0, assists: 0, points: 26, rebounds: 5 },
      { season: "2023/24", club: "Golden State Warriors", competition: "NBA", apps: 74, goals: 0, assists: 0, points: 26, rebounds: 4 },
      { season: "2021/22", club: "Golden State Warriors", competition: "NBA", apps: 64, goals: 0, assists: 0, points: 26, rebounds: 5 },
    ],
    achievements: [
      "Чемпіон NBA (4 рази)", "MVP сезону (2 рази)", "MVP Finals 2022",
      "Рекордсмен за трьохочковими в одному матчі (13)",
    ],
  },

  "novak-djokovic": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Novak_Djokovic_2011_Australian_Open_Quarterfinals.jpg/400px-Novak_Djokovic_2011_Australian_Open_Quarterfinals.jpg",
    overallRating: 97,
    attributes: { serve: 88, forehand: 91, backhand: 99, mental: 99, speed: 93 },
    careerStats: [
      { season: "2023", club: "Сербія", competition: "ATP Tour", apps: 22, goals: 0, assists: 0, rating: 97 },
      { season: "2022", club: "Сербія", competition: "ATP Tour", apps: 24, goals: 0, assists: 0, rating: 96 },
      { season: "2021", club: "Сербія", competition: "ATP Tour", apps: 27, goals: 0, assists: 0, rating: 98 },
    ],
    achievements: [
      "24 титули Grand Slam (рекорд)", "Australian Open (10 разів)", "Roland Garros (3 рази)",
      "Wimbledon (7 разів)", "US Open (4 рази)", "Олімпійське золото 2024 (Париж)",
    ],
  },

  "max-verstappen": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Max_Verstappen_2022_Yas_Marina.jpg/400px-Max_Verstappen_2022_Yas_Marina.jpg",
    overallRating: 99,
    attributes: { pace: 98, mental: 97, consistency: 95, aggression: 88, skill: 97 },
    transferHistory: [
      { season: "2016/17", from: "Scuderia Toro Rosso", to: "Red Bull Racing", fee: "—", date: "01.05.2016" },
      { season: "2015/16", from: "Red Bull Junior", to: "Scuderia Toro Rosso", fee: "—", date: "01.01.2015" },
    ],
    careerStats: [
      { season: "2024", club: "Red Bull Racing", competition: "Formula 1", apps: 24, goals: 0, assists: 0, rating: 99, points: 575 },
      { season: "2023", club: "Red Bull Racing", competition: "Formula 1", apps: 22, goals: 0, assists: 0, rating: 99, points: 575 },
      { season: "2022", club: "Red Bull Racing", competition: "Formula 1", apps: 22, goals: 0, assists: 0, rating: 98, points: 454 },
      { season: "2021", club: "Red Bull Racing", competition: "Formula 1", apps: 22, goals: 0, assists: 0, rating: 97, points: 395 },
    ],
    achievements: [
      "Чемпіон Формули 1 (4 рази — 2021, 2022, 2023, 2024)",
      "Рекорд перемог у сезоні (19 перемог у 2023)",
      "Наймолодший чемпіон F1 у 2021",
    ],
  },

  "mykhailo-mudryk": {
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Mykhailo_Mudryk_2023.jpg/400px-Mykhailo_Mudryk_2023.jpg",
    overallRating: 80,
    attributes: { pace: 96, shooting: 73, passing: 72, dribbling: 86, defending: 34, physical: 65 },
    preferredFoot: "Права", weakFoot: 3, skillMoves: 4,
    transferHistory: [
      { season: "2022/23", from: "Шахтар Донецьк", to: "Chelsea FC", fee: "€70M", date: "15.01.2023" },
      { season: "2021/22", from: "Зоря Луганськ", to: "Шахтар Донецьк", fee: "€2.5M", date: "01.07.2021" },
    ],
    careerStats: [
      { season: "2024/25", club: "Chelsea", competition: "Premier League", apps: 20, goals: 5, assists: 4 },
      { season: "2023/24", club: "Chelsea", competition: "Premier League", apps: 29, goals: 4, assists: 5 },
      { season: "2022/23", club: "Шахтар", competition: "УПЛ", apps: 12, goals: 7, assists: 7 },
    ],
    achievements: [
      "Найкращий молодий гравець України 2022",
      "Виступи за збірну України",
    ],
  },
};
