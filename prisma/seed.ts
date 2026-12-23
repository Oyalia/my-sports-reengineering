import {
  PrismaClient,
  SportType,
  PlayerPosition,
  MatchStatus,
  type Prisma,
} from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { faker } from "@faker-js/faker";
import fs from "node:fs";
import path from "node:path";

interface SeedRealSportsLeague {
  name: string;
  seasons: { standings?: { strTeam: string }[] }[];
}

interface SeedTransfer {
  season: string;
  date: string;
  from: string;
  to: string;
  fee: string;
  type: string;
}

let staticData: { team: string; players: { name: string; position: string; image: string }[] }[] = [];
let realSportsData: SeedRealSportsLeague[] = [];
try {
  const staticPath = path.join(__dirname, "static-data.json");
  staticData = JSON.parse(fs.readFileSync(staticPath, "utf8"));

  const realSportsPath = path.join(__dirname, "real_sports_data.json");
  if (fs.existsSync(realSportsPath)) {
    realSportsData = JSON.parse(fs.readFileSync(realSportsPath, "utf8")) as SeedRealSportsLeague[];
  }
} catch {
  // Optional seed fixtures
}

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL }))
    : undefined,
});

const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// ─── Market Value History ──────────────────────────────────────────────────────
const generateMarketValueHistory = (currentValue: number, age: number) => {
  const years = Math.min(10, age - 17);
  if (years <= 0) return [{ date: `15.06.${2024}`, value: currentValue }];
  const history = [];
  let val = currentValue * (r(20, 40) / 100);
  let yr = 2024 - years;
  for (let i = 0; i <= years; i++) {
    history.push({ date: `15.06.${yr}`, value: Math.round(val) });
    if (i === years - 1) val = currentValue;
    else val *= r(80, 150) / 100;
    yr++;
  }
  return history;
};

// ─── Realistic Injury Types ────────────────────────────────────────────────────
const INJURY_TYPES = [
  { name: "Розтягнення зв'язок гомілкостопу", severity: "medium", minDays: 14, maxDays: 35 },
  { name: "Травма підколінного сухожилля", severity: "high", minDays: 21, maxDays: 56 },
  { name: "Розрив хрестоподібних зв'язок", severity: "critical", minDays: 180, maxDays: 365 },
  { name: "М'язовий розтяг стегна", severity: "medium", minDays: 10, maxDays: 28 },
  { name: "Забій ребер", severity: "low", minDays: 5, maxDays: 14 },
  { name: "Перелом плесневої кістки", severity: "high", minDays: 35, maxDays: 70 },
  { name: "М'язовий спазм спини", severity: "low", minDays: 3, maxDays: 10 },
  { name: "Забій гомілки", severity: "low", minDays: 5, maxDays: 14 },
  { name: "Травма паху", severity: "medium", minDays: 14, maxDays: 28 },
  { name: "Струс мозку", severity: "medium", minDays: 7, maxDays: 21 },
  { name: "Вивих плеча", severity: "medium", minDays: 21, maxDays: 42 },
  { name: "Розтягнення м'язів литки", severity: "low", minDays: 7, maxDays: 21 },
];

const SEVERITY_COLOR: Record<string, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#ee2e24",
  critical: "#7c3aed"
};

const generateInjuries = () => {
  const count = r(0, 4);
  if (count === 0) return [];
  const injuries = [];
  for (let i = 0; i < count; i++) {
    const inj = faker.helpers.arrayElement(INJURY_TYPES);
    const durationDays = r(inj.minDays, inj.maxDays);
    const year = r(2020, 2025);
    const month = String(r(1, 12)).padStart(2, '0');
    const day = String(r(1, 28)).padStart(2, '0');
    injuries.push({
      type: inj.name,
      severity: inj.severity,
      severityColor: SEVERITY_COLOR[inj.severity],
      durationDays,
      date: `${day}.${month}.${year}`,
      status: i === 0 && Math.random() > 0.7 ? 'active' : 'recovered',
      bodyPart: inj.name.split(' ').slice(-1)[0],
    });
  }
  return injuries.sort((a, b) => b.date.split('.').reverse().join('').localeCompare(a.date.split('.').reverse().join('')));
};

// ─── Club Pool for transfers ────────────────────────────────────────────────────
const CLUB_POOL = [
  "Manchester City", "Arsenal", "Liverpool", "Chelsea", "Tottenham",
  "Real Madrid", "Barcelona", "Atlético Madrid", "Sevilla", "Valencia",
  "Bayern Munich", "Borussia Dortmund", "RB Leipzig", "Leverkusen",
  "PSG", "Marseille", "Lyon", "Monaco",
  "Juventus", "Inter Milan", "AC Milan", "Napoli", "Roma",
  "Ajax", "PSV", "Porto", "Benfica", "Sporting CP",
  "Динамо Київ", "Шахтар Донецьк",
  "Академія", "Вільний агент", "Оренда",
];

const generateTransfers = (teamName: string) => {
  const count = r(2, 5);
  const transfers = [];
  let currentTeam = teamName;
  for (let i = 0; i < count; i++) {
    const fromPool = CLUB_POOL.filter(c => c !== currentTeam);
    const from = i === 0 ? faker.helpers.arrayElement(['Академія', 'Вільний агент', 'Молодіжна ліга']) : faker.helpers.arrayElement(fromPool);
    const feeRoll = r(1, 10);
    let fee: string;
    if (feeRoll <= 2) fee = 'Вільний агент';
    else if (feeRoll <= 4) fee = 'Оренда';
    else {
      const amount = r(1, 80);
      fee = amount < 1 ? `€${r(100, 900)}K` : `€${amount}M`;
    }
    const year = r(2015, 2025);
    const month = faker.helpers.arrayElement(['01','07','08']);
    const day = faker.helpers.arrayElement(['01','15','31']);
    transfers.push({
      season: `${year}/${String(year + 1).slice(2)}`,
      date: `${day}.${month}.${year}`,
      from,
      to: currentTeam,
      fee,
      type: fee === 'Оренда' ? 'loan' : fee === 'Вільний агент' ? 'free' : 'transfer',
    });
    currentTeam = from;
  }
  return transfers.sort((a, b) => b.season.localeCompare(a.season));
};

// ─── Real Hardcoded Transfers for Top Players ──────────────────────────────────
const REAL_TRANSFERS: Record<string, SeedTransfer[]> = {
  "Erling Haaland": [
    { season: "2022/23", date: "01.07.2022", from: "Borussia Dortmund", to: "Manchester City", fee: "€60M", type: "transfer" },
    { season: "2020/21", date: "20.01.2020", from: "RB Salzburg", to: "Borussia Dortmund", fee: "€20M", type: "transfer" },
    { season: "2019/20", date: "01.07.2019", from: "Молдe FK", to: "RB Salzburg", fee: "€3M", type: "transfer" },
  ],
  "Kevin De Bruyne": [
    { season: "2015/16", date: "30.08.2015", from: "VfL Wolfsburg", to: "Manchester City", fee: "€76.6M", type: "transfer" },
    { season: "2014/15", date: "03.01.2014", from: "Chelsea", to: "VfL Wolfsburg", fee: "€21.5M", type: "transfer" },
    { season: "2012/13", date: "01.01.2012", from: "RC Genk", to: "Chelsea", fee: "€9M", type: "transfer" },
  ],
  "Bukayo Saka": [
    { season: "2019/20", date: "01.07.2019", from: "Arsenal Academy", to: "Arsenal", fee: "Академія", type: "free" },
    { season: "2023/24", date: "15.06.2023", from: "Arsenal", to: "Arsenal", fee: "Продовження контракту", type: "renewal" },
  ],
  "Martin Ødegaard": [
    { season: "2021/22", date: "09.08.2021", from: "Real Madrid", to: "Arsenal", fee: "€35M", type: "transfer" },
    { season: "2020/21", date: "26.01.2021", from: "Real Madrid", to: "Arsenal", fee: "Оренда", type: "loan" },
    { season: "2015/16", date: "23.01.2015", from: "Strømsgodset", to: "Real Madrid", fee: "€3M", type: "transfer" },
  ],
  "Vinicius Junior": [
    { season: "2018/19", date: "01.07.2018", from: "Flamengo", to: "Real Madrid", fee: "€45M", type: "transfer" },
  ],
  "Jude Bellingham": [
    { season: "2023/24", date: "14.06.2023", from: "Borussia Dortmund", to: "Real Madrid", fee: "€103M", type: "transfer" },
    { season: "2020/21", date: "20.07.2020", from: "Birmingham City", to: "Borussia Dortmund", fee: "€25M", type: "transfer" },
  ],
  "Lamine Yamal": [
    { season: "2023/24", date: "01.07.2023", from: "Barcelona B", to: "Barcelona", fee: "Академія", type: "free" },
  ],
  "Robert Lewandowski": [
    { season: "2022/23", date: "19.07.2022", from: "Bayern Munich", to: "Barcelona", fee: "€45M", type: "transfer" },
    { season: "2014/15", date: "01.07.2014", from: "Borussia Dortmund", to: "Bayern Munich", fee: "Вільний агент", type: "free" },
  ],
  "Pedri": [
    { season: "2020/21", date: "03.08.2020", from: "Las Palmas", to: "Barcelona", fee: "€5M", type: "transfer" },
  ],
};

// ─── Sport-specific attributes ─────────────────────────────────────────────────
const generateDetailedAttributes = (sport: SportType, position: PlayerPosition) => {
  if (sport === SportType.FOOTBALL) {
    if (position === PlayerPosition.GOALKEEPER) {
      return {
        DIV: { overall: r(75, 95), diving: r(75, 96), reflexes: r(74, 97), positioning: r(70, 95) },
        HAN: { overall: r(70, 92), handling: r(70, 94), oneOnOnes: r(68, 90) },
        KIC: { overall: r(65, 90), goalKicks: r(60, 92), shortDist: r(65, 90) },
        REF: { overall: r(75, 96), reflexes: r(76, 97), aerialReach: r(70, 93) },
        SPD: { overall: r(30, 65), acceleration: r(30, 65), sprintSpeed: r(28, 60) },
        POS: { overall: r(70, 94), positioningSkill: r(72, 95), communication: r(68, 92) },
      };
    }
    const isDef = position === PlayerPosition.DEFENDER;
    const isMid = position === PlayerPosition.MIDFIELDER;
    const isFwd = position === PlayerPosition.FORWARD;
    return {
      PAC: { overall: isDef ? r(60, 85) : r(75, 95), acceleration: r(70, 95), sprintSpeed: r(70, 95) },
      SHO: {
        overall: isFwd ? r(80, 95) : isMid ? r(65, 85) : r(30, 60),
        positioning: r(60, 95), finishing: r(50, 95), shotPower: r(60, 95),
        longShots: r(50, 90), volleys: r(40, 90), penalties: r(40, 90),
      },
      PAS: {
        overall: isMid ? r(80, 95) : r(60, 85),
        vision: r(60, 95), crossing: r(50, 90), fkAcc: r(40, 90),
        shortPass: r(60, 95), longPass: r(50, 95), curve: r(40, 90),
      },
      DRI: {
        overall: isFwd || isMid ? r(75, 95) : r(55, 75),
        agility: r(60, 95), balance: r(60, 95), reactions: r(70, 95),
        ballControl: r(60, 95), dribbling: r(60, 95), composure: r(60, 95),
      },
      DEF: {
        overall: isDef ? r(80, 95) : isMid ? r(60, 85) : r(30, 50),
        interceptions: r(30, 95), headingAcc: r(40, 95),
        defAwareness: r(30, 95), standTackle: r(30, 95), slideTackle: r(30, 95),
      },
      PHY: {
        overall: isDef ? r(80, 95) : r(60, 85),
        jumping: r(60, 95), stamina: r(60, 95), strength: r(50, 95), aggression: r(50, 95),
      },
    };
  }
  if (sport === SportType.BASKETBALL) {
    const isGuard = position === PlayerPosition.DEFENDER;
    return {
      SHT: { overall: isGuard ? r(80, 98) : r(60, 85), threePt: r(60, 98), midRange: r(65, 95), freeThrow: r(70, 98) },
      FIN: { overall: r(70, 95), layups: r(70, 97), dunks: r(40, 98), postMoves: r(50, 90) },
      PLY: { overall: isGuard ? r(80, 98) : r(50, 75), ballHandle: r(60, 98), passing: r(60, 98), vision: r(60, 97) },
      DEF: { overall: r(70, 95), perimeter: r(65, 97), interior: r(60, 95), helpDef: r(60, 97) },
      REB: { overall: isGuard ? r(40, 60) : r(80, 98), offReb: r(40, 95), defReb: r(50, 98) },
      ATH: { overall: r(75, 98), speed: r(75, 99), vertical: r(70, 98), stamina: r(70, 98) },
    };
  }
  if (sport === SportType.HOCKEY) {
    if (position === PlayerPosition.GOALKEEPER) {
      return {
        REF: { overall: r(80, 95), gloveHand: r(80, 96), blocker: r(78, 95) },
        GLO: { overall: r(80, 95), gloveSave: r(80, 97), pokeSave: r(75, 93) },
        BLK: { overall: r(80, 95), positioning: r(80, 96), readingGame: r(78, 94) },
        POS: { overall: r(80, 95), crease: r(80, 96), rebound: r(75, 93) },
      };
    }
    const isDef = position === PlayerPosition.DEFENDER;
    const isFwd = position === PlayerPosition.FORWARD;
    return {
      SKA: { overall: r(75, 95), speed: r(75, 97), agility: r(70, 95), edgework: r(72, 94) },
      SHO: { overall: isFwd ? r(80, 95) : r(60, 80), wristShot: r(70, 97), slapShot: r(65, 95), accuracy: r(68, 95) },
      PUC: { overall: r(75, 95), stickHandling: r(72, 97), passingAcc: r(70, 97), puckControl: r(70, 96) },
      DEF: { overall: isDef ? r(80, 95) : r(55, 75), positioning: r(70, 96), checking: r(68, 95), gapControl: r(70, 94) },
      PHY: { overall: r(75, 95), strength: r(70, 96), toughness: r(72, 95), stamina: r(70, 97) },
    };
  }
  if (sport === SportType.TENNIS) {
    return {
      SRV: { overall: r(80, 98), firstServe: r(80, 99), secondServe: r(75, 95), aces: r(70, 98) },
      FOR: { overall: r(80, 98), topspin: r(78, 99), flat: r(75, 97), slice: r(72, 95) },
      BCK: { overall: r(80, 98), backhand: r(78, 99), twoHanded: r(75, 98), slice: r(72, 95) },
      VOL: { overall: r(70, 90), netPlay: r(68, 92), overhead: r(65, 90) },
      MOV: { overall: r(80, 98), courtSpeed: r(80, 99), footwork: r(78, 98), recovery: r(76, 96) },
      MEN: { overall: r(80, 98), composure: r(78, 99), clutch: r(75, 98), endurance: r(80, 98) },
    };
  }
  return { overall: r(70, 90) };
};

// ─── Real League Names & Country Data ───────────────────────────────────────────
const LEAGUE_DATA: Record<string, { country: string, emoji: string }> = {
  // Football
  "Premier League": { country: "Англія", emoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  "La Liga": { country: "Іспанія", emoji: "🇪🇸" },
  "Serie A": { country: "Італія", emoji: "🇮🇹" },
  "Bundesliga": { country: "Німеччина", emoji: "🇩🇪" },
  "Ligue 1": { country: "Франція", emoji: "🇫🇷" },
  "Eredivisie": { country: "Нідерланди", emoji: "🇳🇱" },
  "Primeira Liga": { country: "Португалія", emoji: "🇵🇹" },
  "MLS": { country: "США", emoji: "🇺🇸" },
  "Brasileirao": { country: "Бразилія", emoji: "🇧🇷" },
  "Liga Profesional": { country: "Аргентина", emoji: "🇦🇷" },
  "Scottish Premiership": { country: "Шотландія", emoji: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  "Turkish Super Lig": { country: "Туреччина", emoji: "🇹🇷" },
  "Belgian Pro League": { country: "Бельгія", emoji: "🇧🇪" },
  "Swiss Super League": { country: "Швейцарія", emoji: "🇨🇭" },
  "Austrian Bundesliga": { country: "Австрія", emoji: "🇦🇹" },
  "Danish Superliga": { country: "Данія", emoji: "🇩🇰" },
  "Swedish Allsvenskan": { country: "Швеція", emoji: "🇸🇪" },
  "Norwegian Eliteserien": { country: "Норвегія", emoji: "🇳🇴" },
  "J1 League": { country: "Японія", emoji: "🇯🇵" },
  "K League 1": { country: "Південна Корея", emoji: "🇰🇷" },

  // Basketball
  "NBA": { country: "США", emoji: "🇺🇸" },
  "EuroLeague": { country: "Європа", emoji: "🇪🇺" },
  "Liga ACB": { country: "Іспанія", emoji: "🇪🇸" },
  "LNB Pro A": { country: "Франція", emoji: "🇫🇷" },
  "BBL": { country: "Німеччина", emoji: "🇩🇪" },
  "Lega Basket Serie A": { country: "Італія", emoji: "🇮🇹" },
  "BSL": { country: "Туреччина", emoji: "🇹🇷" },
  "A1 Ethniki": { country: "Греція", emoji: "🇬🇷" },
  "NBL Australia": { country: "Австралія", emoji: "🇦🇺" },
  "CBA": { country: "Китай", emoji: "🇨🇳" },
  "B.League": { country: "Японія", emoji: "🇯🇵" },
  "KBL": { country: "Південна Корея", emoji: "🇰🇷" },
  "PBA": { country: "Філіппіни", emoji: "🇵🇭" },
  "NBB Brazil": { country: "Бразилія", emoji: "🇧🇷" },
  "Liga Nacional": { country: "Аргентина", emoji: "🇦🇷" },
  "BSN": { country: "Пуерто-Рико", emoji: "🇵🇷" },
  "Basketligaen": { country: "Данія", emoji: "🇩🇰" },
  "Basket League": { country: "Греція", emoji: "🇬🇷" },
  "Korisliiga": { country: "Фінляндія", emoji: "🇫🇮" },
  "Basketball Champions League": { country: "Європа", emoji: "🇪🇺" },

  // Hockey
  "NHL": { country: "США/Канада", emoji: "🇺🇸" },
  "AHL": { country: "США/Канада", emoji: "🇺🇸" },
  "SHL": { country: "Швеція", emoji: "🇸🇪" },
  "Liiga": { country: "Фінляндія", emoji: "🇫🇮" },
  "NL": { country: "Швейцарія", emoji: "🇨🇭" },
  "DEL": { country: "Німеччина", emoji: "🇩🇪" },
  "Extraliga Czech": { country: "Чехія", emoji: "🇨🇿" },
  "Extraliga Slovak": { country: "Словаччина", emoji: "🇸🇰" },
  "ICE Hockey League": { country: "Австрія", emoji: "🇦🇹" },
  "HockeyAllsvenskan": { country: "Швеція", emoji: "🇸🇪" },
  "Mestis": { country: "Фінляндія", emoji: "🇫🇮" },
  "Ligue Magnus": { country: "Франція", emoji: "🇫🇷" },
  "Metal Ligaen": { country: "Данія", emoji: "🇩🇰" },
  "Elite Ice Hockey League": { country: "Велика Британія", emoji: "🇬🇧" },
  "Asia League": { country: "Азія", emoji: "🌏" },
  "Fjordkraft-ligaen": { country: "Норвегія", emoji: "🇳🇴" },
  "Polska Hokej Liga": { country: "Польща", emoji: "🇵🇱" },
  "Bet-at-home Ice Hockey League": { country: "Австрія", emoji: "🇦🇹" },
  "Alps Hockey League": { country: "Європа", emoji: "🇪🇺" },
  "ICEHL": { country: "Австрія", emoji: "🇦🇹" },

  // Tennis
  "ATP Masters 1000": { country: "Міжнародний", emoji: "🌍" },
  "Grand Slam": { country: "Міжнародний", emoji: "🌍" },
};

const REAL_LEAGUES = {
  FOOTBALL: [
    "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1",
    "Eredivisie", "Primeira Liga", "MLS", "Brasileirao", "Liga Profesional",
    "Scottish Premiership", "Turkish Super Lig", "Belgian Pro League", "Swiss Super League", "Austrian Bundesliga",
    "Danish Superliga", "Swedish Allsvenskan", "Norwegian Eliteserien", "J1 League", "K League 1",
  ],
  BASKETBALL: [
    "NBA", "EuroLeague", "Liga ACB", "LNB Pro A", "BBL",
    "Lega Basket Serie A", "BSL", "A1 Ethniki", "NBL Australia",
    "CBA", "B.League", "KBL", "PBA", "NBB Brazil",
    "Liga Nacional", "BSN", "Basketligaen", "Basket League", "Korisliiga", "Basketball Champions League",
  ],
  HOCKEY: [
    "NHL", "AHL", "SHL", "Liiga",
    "NL", "DEL", "Extraliga Czech", "Extraliga Slovak", "ICE Hockey League",
    "HockeyAllsvenskan", "Mestis", "Ligue Magnus",
    "Metal Ligaen", "Elite Ice Hockey League", "Asia League", "Fjordkraft-ligaen", "Polska Hokej Liga", "Bet-at-home Ice Hockey League", "Alps Hockey League", "ICEHL",
  ],
  TENNIS: [
    "ATP Masters 1000", "ATP 500", "ATP 250", "Grand Slam", "ATP Finals",
    "WTA 1000", "WTA 500", "WTA 250", "WTA Finals", "Davis Cup",
    "BJK Cup", "Laver Cup", "ATP Challenger", "ITF Mens", "ITF Womens",
    "United Cup", "Hopman Cup", "Olympics", "Next Gen ATP Finals", "Exhibition",
  ],
};

// Real team names for select leagues
const REAL_TEAMS: Record<string, string[]> = {
  "La Liga": ["Real Madrid","Barcelona","Atletico Madrid","Girona","Athletic Club","Real Sociedad","Real Betis","Villarreal","Valencia","Alaves","Osasuna","Getafe","Celta Vigo","Sevilla","Mallorca","Las Palmas","Rayo Vallecano","Leganes","Valladolid","Espanyol"],
  "Premier League": ["Manchester City","Arsenal","Liverpool","Aston Villa","Tottenham","Chelsea","Newcastle","Manchester United","West Ham","Brighton","Wolves","Fulham","Bournemouth","Crystal Palace","Brentford","Everton","Nottm Forest","Luton","Burnley","Sheffield United"],
  "Serie A": ["Inter Milan","Juventus","AC Milan","Atalanta","Fiorentina","Bologna","Roma","Lazio","Torino","Napoli","Monza","Lecce","Genoa","Cagliari","Udinese","Frosinone","Empoli","Hellas Verona","Sassuolo","Salernitana"],
  "Bundesliga": ["Bayer Leverkusen","Bayern Munich","Stuttgart","Borussia Dortmund","RB Leipzig","Hoffenheim","Eintracht Frankfurt","FC Heidenheim","Freiburg","Werder Bremen","Augsburg","Borussia Monchengladbach","Union Berlin","Bochum","Wolfsburg","Mainz","Cologne","Darmstadt"],
  "Ligue 1": ["Paris Saint-Germain","Monaco","Brest","Lille","Nice","Lyon","Marseille","Lens","Reims","Rennes","Montpellier","Toulouse","Strasbourg","Nantes","Metz","Lorient","Clermont","Le Havre"],
  "NBA": ["Boston Celtics","Oklahoma City Thunder","Milwaukee Bucks","Denver Nuggets","Minnesota Timberwolves","Cleveland Cavaliers","New York Knicks","LA Clippers","Phoenix Suns","Golden State Warriors","LA Lakers","Philadelphia 76ers","Miami Heat","Dallas Mavericks","Sacramento Kings","Indiana Pacers","New Orleans Pelicans","Orlando Magic","Atlanta Hawks","Chicago Bulls","Brooklyn Nets","Toronto Raptors","Portland Trail Blazers","San Antonio Spurs","Detroit Pistons","Washington Wizards","Charlotte Hornets","Utah Jazz","Memphis Grizzlies","Houston Rockets"],
  "NHL": ["Vegas Golden Knights","Edmonton Oilers","Florida Panthers","Colorado Avalanche","Boston Bruins","Carolina Hurricanes","Toronto Maple Leafs","New York Rangers","Vancouver Canucks","Dallas Stars","Tampa Bay Lightning","Pittsburgh Penguins","Nashville Predators","Winnipeg Jets","St. Louis Blues","Minnesota Wild","New Jersey Devils","Seattle Kraken","Detroit Red Wings","Ottawa Senators","Philadelphia Flyers","Calgary Flames","New York Islanders","Los Angeles Kings","Anaheim Ducks","San Jose Sharks","Columbus Blue Jackets","Buffalo Sabres","Arizona Coyotes","Montreal Canadiens"],
  "SHL": ["Djurgarden","Frolunda","Skelleftea AIK","Modo Hockey","Leksands IF","Brynas IF","Rogle BK","Malmo Redhawks","IFK Gothenburg","Vaxjo Lakers","HV71","Timra IK","Linkoping HC","Farjestad BK"],
};

// ─── Real logos for known teams (TheSportsDB PNG CDN) ────────────────────────
export const TEAM_LOGOS: Record<string, string> = {
  "Manchester City":   "https://www.thesportsdb.com/images/media/team/badge/vwpiut1467462651.png",
  "Arsenal":           "https://www.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png",
  "Liverpool":         "https://www.thesportsdb.com/images/media/team/badge/uvqdr31467459683.png",
  "Chelsea":           "https://www.thesportsdb.com/images/media/team/badge/yvwvtu1448813215.png",
  "Manchester United": "https://www.thesportsdb.com/images/media/team/badge/xvuwtw1448813215.png",
  "Tottenham":         "https://www.thesportsdb.com/images/media/team/badge/ywtvtr1448813215.png",
  "Newcastle":         "https://www.thesportsdb.com/images/media/team/badge/qs44141685111546.png",
  "Aston Villa":       "https://www.thesportsdb.com/images/media/team/badge/yvpwtv1448813121.png",
  "West Ham":          "https://www.thesportsdb.com/images/media/team/badge/utwvrp1448813126.png",
  "Brighton":          "https://www.thesportsdb.com/images/media/team/badge/bqqy2z1685110796.png",
  "Wolves":            "https://www.thesportsdb.com/images/media/team/badge/po1q0s1685110912.png",
  "Fulham":            "https://www.thesportsdb.com/images/media/team/badge/sqxuxt1448813120.png",
  "Bournemouth":       "https://www.thesportsdb.com/images/media/team/badge/tt9rsy1685110859.png",
  "Crystal Palace":    "https://www.thesportsdb.com/images/media/team/badge/6cb5jq1685111040.png",
  "Brentford":         "https://www.thesportsdb.com/images/media/team/badge/ksi2201639061205.png",
  "Everton":           "https://www.thesportsdb.com/images/media/team/badge/xpqqvr1448813127.png",
  "Nottm Forest":      "https://www.thesportsdb.com/images/media/team/badge/3h5zq31685110892.png",
  // ⚽ FOOTBALL — La Liga
  "Real Madrid":       "https://www.thesportsdb.com/images/media/team/badge/xvuwtw1486480013.png",
  "Barcelona":         "https://www.thesportsdb.com/images/media/team/badge/vwqvqx1448813325.png",
  "Atletico Madrid":   "https://www.thesportsdb.com/images/media/team/badge/xwpvwq1448813326.png",
  "Sevilla":           "https://www.thesportsdb.com/images/media/team/badge/xytrqw1448813331.png",
  "Real Sociedad":     "https://www.thesportsdb.com/images/media/team/badge/yvpwqv1448813335.png",
  "Real Betis":        "https://www.thesportsdb.com/images/media/team/badge/xvpvwt1448813334.png",
  "Villarreal":        "https://www.thesportsdb.com/images/media/team/badge/xwqvwu1448813338.png",
  "Athletic Club":     "https://www.thesportsdb.com/images/media/team/badge/vwpvwt1448813327.png",
  "Valencia":          "https://www.thesportsdb.com/images/media/team/badge/ywpvwt1448813337.png",
  // ⚽ FOOTBALL — Serie A
  "Juventus":          "https://www.thesportsdb.com/images/media/team/badge/yuvuts1448813280.png",
  "Inter Milan":       "https://www.thesportsdb.com/images/media/team/badge/uvqsr01467460882.png",
  "AC Milan":          "https://www.thesportsdb.com/images/media/team/badge/purvxp1448813266.png",
  "Napoli":            "https://www.thesportsdb.com/images/media/team/badge/tuvpwq1448813275.png",
  "Roma":              "https://www.thesportsdb.com/images/media/team/badge/ttrsxw1448813276.png",
  "Lazio":             "https://www.thesportsdb.com/images/media/team/badge/puwxsp1448813271.png",
  "Atalanta":          "https://www.thesportsdb.com/images/media/team/badge/svwxtr1448813267.png",
  "Fiorentina":        "https://www.thesportsdb.com/images/media/team/badge/trvqwq1448813269.png",
  // ⚽ FOOTBALL — Bundesliga
  "Bayern Munich":     "https://www.thesportsdb.com/images/media/team/badge/tsqrtv1448813494.png",
  "Borussia Dortmund": "https://www.thesportsdb.com/images/media/team/badge/xy7prm1687953785.png",
  "RB Leipzig":        "https://www.thesportsdb.com/images/media/team/badge/qbbb5r1472659273.png",
  "Bayer Leverkusen":  "https://www.thesportsdb.com/images/media/team/badge/sr0f3q1685111547.png",
  "Eintracht Frankfurt": "https://www.thesportsdb.com/images/media/team/badge/xvqtqr1448813499.png",
  // ⚽ FOOTBALL — Ligue 1
  "Paris Saint-Germain": "https://www.thesportsdb.com/images/media/team/badge/rx1ypf1569297822.png",
  "Monaco":            "https://www.thesportsdb.com/images/media/team/badge/8v78ax1685111685.png",
  "Lyon":              "https://www.thesportsdb.com/images/media/team/badge/sputsy1448813446.png",
  "Marseille":         "https://www.thesportsdb.com/images/media/team/badge/qvvqtu1448813443.png",
  // 🏀 BASKETBALL
  "Boston Celtics":    "https://www.thesportsdb.com/images/media/team/badge/yqruyq1422052104.png",
  "LA Lakers":         "https://www.thesportsdb.com/images/media/team/badge/sprxux1422052119.png",
  "Golden State Warriors": "https://www.thesportsdb.com/images/media/team/badge/rtwvtu1422052112.png",
  "Chicago Bulls":     "https://www.thesportsdb.com/images/media/team/badge/spwvtr1422052107.png",
  "Miami Heat":        "https://www.thesportsdb.com/images/media/team/badge/qtrwtu1422052119.png",
  "Dallas Mavericks":  "https://www.thesportsdb.com/images/media/team/badge/uqvstu1422052109.png",
  "New York Knicks":   "https://www.thesportsdb.com/images/media/team/badge/xpvvqr1422052123.png",
  "Denver Nuggets":    "https://www.thesportsdb.com/images/media/team/badge/qsvwuv1422052110.png",
  "Milwaukee Bucks":   "https://www.thesportsdb.com/images/media/team/badge/vqppuq1547411944.png",
  "Oklahoma City Thunder": "https://www.thesportsdb.com/images/media/team/badge/svvwwt1422052124.png",
  // 🏒 HOCKEY
  "Vegas Golden Knights": "https://www.thesportsdb.com/images/media/team/badge/2sqqwg1507249667.png",
  "Edmonton Oilers":   "https://www.thesportsdb.com/images/media/team/badge/mf3q1y1570818344.png",
  "Toronto Maple Leafs": "https://www.thesportsdb.com/images/media/team/badge/tq4pbk1546021018.png",
  "Boston Bruins":     "https://www.thesportsdb.com/images/media/team/badge/fq3ppq1546021014.png",
  "Florida Panthers":  "https://www.thesportsdb.com/images/media/team/badge/rjhd0g1685112064.png",
  "Colorado Avalanche":"https://www.thesportsdb.com/images/media/team/badge/tqxwxu1546021015.png",
  "New York Rangers":  "https://www.thesportsdb.com/images/media/team/badge/sxrxut1546021026.png",
  "Tampa Bay Lightning": "https://www.thesportsdb.com/images/media/team/badge/quvvsu1546021031.png",
};

// ─── Real Inter Milan Squad (Flashscore Data) ──────────────────────────────
const INTER_PLAYERS = [
  { name: "Раффаеле Ді Дженнаро", position: "GOALKEEPER", image: "https://static.flashscore.com/res/image/data/bw31wswS-zqcymCW5.png" },
  { name: "Янн Зоммер", position: "GOALKEEPER", image: "https://static.flashscore.com/res/image/data/rXpYVzDr-tthbmPKB.png" },
  { name: "Хосеп Мартінес", position: "GOALKEEPER", image: "https://static.flashscore.com/res/image/data/lnmawCWg-EqPAgSvm.png" },
  { name: "Мануель Аканджі", position: "DEFENDER", image: "https://static.flashscore.com/res/image/data/nTucRVEa-UcGHljnh.png" },
  { name: "Франческо Ачербі", position: "DEFENDER", image: "https://static.flashscore.com/res/image/data/K2JAS7Xg-l4O8Rarn.png" },
  { name: "Алессандро Бастоні", position: "DEFENDER", image: "https://static.flashscore.com/res/image/data/OQ4tQag5-2qxklmQk.png" },
  { name: "Ніколо Барелла", position: "MIDFIELDER", image: "https://static.flashscore.com/res/image/data/SUwogejl-QLwokTAq.png" },
  { name: "Пйотр Зелінський", position: "MIDFIELDER", image: "https://static.flashscore.com/res/image/data/M3VbXpXg-GK7wdRvt.png" },
  { name: "Хакан Чалханоглу", position: "MIDFIELDER", image: "https://static.flashscore.com/res/image/data/zwjSjLEG-zuLn9l2F.png" },
  { name: "Луїс Енріке", position: "FORWARD", image: "https://static.flashscore.com/res/image/data/KdIjn7EG-YejbsAT4.png" },
  { name: "Анж-Йоан Бонні", position: "FORWARD", image: "https://static.flashscore.com/res/image/data/xj8fEKyS-pQChxMqF.png" },
  { name: "Франческо Піо Еспозіто", position: "FORWARD", image: "https://static.flashscore.com/res/image/data/EeTCESwS-SKQNvWSO.png" }
];

// ─── Real player name pools by sport ─────────────────────────────────────────
const PLAYER_NAMES = {
  FOOTBALL: [
    "Erling Haaland","Kylian Mbappe","Vinicius Jr","Jude Bellingham","Mohamed Salah",
    "Harry Kane","Lautaro Martinez","Phil Foden","Bukayo Saka","Pedri",
    "Rodri","Federico Valverde","Gavi","Marcus Rashford","Leroy Sane",
    "Son Heung-min","Robert Lewandowski","Karim Benzema","Bernardo Silva","Kevin De Bruyne",
    "Trent Alexander-Arnold","Virgil van Dijk","Ruben Dias","William Saliba","Achraf Hakimi",
    "Alisson Becker","Ederson","Marc-Andre ter Stegen","David Raya","Mike Maignan",
    "Declan Rice","Florian Wirtz","Jamal Musiala","Nico Williams","Lamine Yamal",
    "Antoine Griezmann","Ollie Watkins","Cole Palmer","Alexander Isak","Evan Ferguson",
    "Alexis Mac Allister","Martin Odegaard","Bruno Fernandes","Toni Kroos","Xavi Simons",
    "Dani Carvajal","Lucas Hernandez","John Stones","Joao Cancelo","Kyle Walker",
  ],
  BASKETBALL: [
    "LeBron James","Stephen Curry","Kevin Durant","Giannis Antetokounmpo","Luka Doncic",
    "Joel Embiid","Nikola Jokic","Jayson Tatum","Damian Lillard","Zion Williamson",
    "Anthony Davis","Devin Booker","Ja Morant","Trae Young","Donovan Mitchell",
    "Bam Adebayo","Karl-Anthony Towns","De'Aaron Fox","Tyrese Haliburton","Pascal Siakam",
    "Shai Gilgeous-Alexander","Paul George","Kawhi Leonard","Jimmy Butler","Chris Paul",
    "Russell Westbrook","Kyrie Irving","James Harden","Bradley Beal","Draymond Green",
  ],
  HOCKEY: [
    "Connor McDavid","Nathan MacKinnon","David Pastrnak","Auston Matthews","Leon Draisaitl",
    "Matthew Tkachuk","Mikko Rantanen","Cale Makar","Victor Hedman","Erik Karlsson",
    "Andrei Vasilevskiy","Igor Shesterkin","Juuse Saros","Frederik Andersen","Ilya Sorokin",
    "Brad Marchand","Patrice Bergeron","Sidney Crosby","Alex Ovechkin","Evgeni Malkin",
    "Elias Pettersson","Quinn Hughes","Adam Fox","Miro Heiskanen","Roman Josi",
    "Brayden Point","Mitchell Marner","William Nylander","Kyle Connor","Sebastian Aho",
  ],
  TENNIS: [
    "Novak Djokovic","Carlos Alcaraz","Jannik Sinner","Daniil Medvedev","Alexander Zverev",
    "Stefanos Tsitsipas","Andrey Rublev","Holger Rune","Casper Ruud","Hubert Hurkacz",
    "Iga Swiatek","Aryna Sabalenka","Coco Gauff","Elena Rybakina","Jessica Pegula",
    "Caroline Wozniacki","Madison Keys","Belinda Bencic","Barbora Krejcikova","Maria Sakkari",
    "Rafael Nadal","Andy Murray","Nick Kyrgios","Taylor Fritz","Tommy Paul",
  ],
};

// ─── Player position logic per sport ─────────────────────────────────────────
export function assignPosition(sport: string, index: number, total: number): PlayerPosition {
  if (sport === "FOOTBALL") {
    const gkCount = Math.ceil(total * 0.1);   // ~10%
    const defCount = Math.ceil(total * 0.27);  // ~27%
    const midCount = Math.ceil(total * 0.37);  // ~37%
    if (index < gkCount) return PlayerPosition.GOALKEEPER;
    if (index < gkCount + defCount) return PlayerPosition.DEFENDER;
    if (index < gkCount + defCount + midCount) return PlayerPosition.MIDFIELDER;
    return PlayerPosition.FORWARD;
  }
  if (sport === "BASKETBALL") {
    // Centers, Forwards, Guards - only two positions available
    return index < Math.ceil(total * 0.5) ? PlayerPosition.FORWARD : PlayerPosition.DEFENDER;
  }
  if (sport === "HOCKEY") {
    const gkCount = Math.ceil(total * 0.1);   // ~10%
    const defCount = Math.ceil(total * 0.33);  // ~33%
    if (index < gkCount) return PlayerPosition.GOALKEEPER;
    if (index < gkCount + defCount) return PlayerPosition.DEFENDER;
    return PlayerPosition.FORWARD;
  }
  if (sport === "TENNIS") {
    return PlayerPosition.UNKNOWN; // Individuals
  }
  return PlayerPosition.UNKNOWN;
}

// ─── Team counts per sport ─────────────────────────────────────────────────────
function getTeamCount(sport: string, leagueName: string): number {
  if (REAL_TEAMS[leagueName]) return REAL_TEAMS[leagueName].length;
  if (sport === "FOOTBALL")   return r(16, 24);  // League sizes vary
  if (sport === "BASKETBALL") return r(12, 30);  // NBA=30, smaller leagues 12-16
  if (sport === "HOCKEY")     return r(12, 32);  // NHL=32, smaller 12-16
  if (sport === "TENNIS")     return r(8, 32);   // Draw sizes
  return r(12, 20);
}

// ─── Player counts per sport ───────────────────────────────────────────────────
export function getPlayerCount(sport: string): number {
  if (sport === "FOOTBALL")   return r(22, 35);  // ~25 per squad
  if (sport === "BASKETBALL") return r(13, 17);  // NBA roster 15-17
  if (sport === "HOCKEY")     return r(20, 26);  // ~23 per roster
  if (sport === "TENNIS")     return r(1, 3);    // Individual players per "team" in tour context
  return r(15, 25);
}

// ─── Main Seeder ───────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Starting Massive Seeding...");

  await prisma.playerStats.deleteMany();
  await prisma.player.deleteMany();
  await prisma.match.deleteMany();        // must go before teams (FK: homeTeamId/awayTeamId)
  await prisma.standing.deleteMany();
  await prisma.team.deleteMany();
  await prisma.season.deleteMany();
  await prisma.league.deleteMany();
  await prisma.sportEntity.deleteMany();

  const sports = [
    { name: "Футбол",    type: SportType.FOOTBALL,   slug: "football",   icon: "⚽" },
    { name: "Баскетбол", type: SportType.BASKETBALL, slug: "basketball", icon: "🏀" },
    { name: "Теніс",     type: SportType.TENNIS,     slug: "tennis",     icon: "🎾" },
    { name: "Хокей",     type: SportType.HOCKEY,     slug: "hockey",     icon: "🏒" },
  ];

  const sportEntityIds: Record<string, string> = {};
  for (const s of sports) {
    const e = await prisma.sportEntity.create({ data: s });
    sportEntityIds[s.type] = e.id;
  }

  const BATCH_SIZE = 3000;
  let playerBatch: Prisma.PlayerCreateManyInput[] = [];
  let statsBatch: Prisma.PlayerStatsCreateManyInput[] = [];

  const flushBatches = async () => {
    if (playerBatch.length > 0) {
      console.log(`  → inserting ${playerBatch.length} players...`);
      await prisma.player.createMany({ data: playerBatch, skipDuplicates: true });
      playerBatch = [];
    }
    if (statsBatch.length > 0) {
      await prisma.playerStats.createMany({ data: statsBatch, skipDuplicates: true });
      statsBatch = [];
    }
  };

  for (const sport of Object.keys(REAL_LEAGUES) as Array<keyof typeof REAL_LEAGUES>) {
    const sportType = SportType[sport];
    const leagueNames = REAL_LEAGUES[sport];
    console.log(`\n🏆 ${sport} — ${leagueNames.length} leagues`);

    for (let li = 0; li < Math.min(5, leagueNames.length); li++) {
      const leagueName = leagueNames[li];
      const leagueData = LEAGUE_DATA[leagueName] || { country: "Міжнародна", emoji: "🌍" };
      const leagueTeams: string[] = [];
      const league = await prisma.league.create({
        data: {
          id: faker.string.uuid(),
          name: leagueName,
          shortName: leagueName.replace(/[^A-Z0-9]/gi, "").substring(0, 4).toUpperCase(),
          country: leagueData.country,
          countryCode: leagueData.emoji,
          logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(leagueName)}&backgroundColor=000000,111111&shape1Color=ee2e24`,
          sportType: sportType,
          sportId: sportEntityIds[sportType],
          isPinned: li < 5,
        },
      });

      const createdSeasons = [];
      for (let y = 2020; y <= 2025; y++) {
        const sName = `${y}/${(y+1).toString().slice(2)}`;
        const s = await prisma.season.create({
          data: {
            name: sName,
            startDate: new Date(`${y}-08-01`),
            endDate: new Date(`${y+1}-05-30`),
            isCurrent: y === 2025,
            leagueId: league.id,
          }
        });
        createdSeasons.push(s);
      }

      // Determine team count
      const realDataLeague = realSportsData.find(d => d.name === leagueName);
      let realTeamNames: string[] = [];
      if (realDataLeague && realDataLeague.seasons[0]?.standings) {
        realTeamNames = realDataLeague.seasons[0].standings.map((st) => st.strTeam);
      }
      
      const teamCount = Math.max(getTeamCount(sport, leagueName), realTeamNames.length);
      const realTeamsList = REAL_TEAMS[leagueName];

      const usedTeamNames = new Set<string>();

      for (let ti = 0; ti < teamCount; ti++) {
        let teamName: string;
        if (realTeamNames[ti] && !usedTeamNames.has(realTeamNames[ti])) {
          teamName = realTeamNames[ti];
        } else if (realTeamsList) {
          // Find the first team in realTeamsList that hasn't been used yet
          const unusedTeam = realTeamsList.find(t => !usedTeamNames.has(t));
          if (unusedTeam) {
            teamName = unusedTeam;
          } else {
            const suffix = sport === "FOOTBALL" ? " FC" : sport === "BASKETBALL" ? " Hoops" : sport === "HOCKEY" ? " HC" : " TC";
            teamName = faker.location.city() + suffix;
          }
        } else {
          const suffix = sport === "FOOTBALL" ? " FC" : sport === "BASKETBALL" ? " Hoops" : sport === "HOCKEY" ? " HC" : " TC";
          teamName = faker.location.city() + suffix;
        }
        
        usedTeamNames.add(teamName);

        const slugBase = faker.helpers.slugify(`${teamName} ${leagueName} ${sport}`).toLowerCase().substring(0, 80);

        const team = await prisma.team.create({
          data: {
            id: faker.string.uuid(),
            name: teamName,
            shortName: teamName.replace(/[^A-Za-z ]/g, "").split(" ").map((w: string) => w[0] || "").join("").substring(0, 3).toUpperCase(),
            slug: `${slugBase}-${faker.string.alphanumeric(4)}`,
            logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(teamName)}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`,
            country: league.country,
            city: teamName.split(" ")[0],
            leagues: { connect: { id: league.id } },
          },
        });
        
        leagueTeams.push(team.id);

        for (const s of createdSeasons) {
          await prisma.standing.create({
            data: {
              position: ti + 1,
              teamId: team.id,
              seasonId: s.id,
              played: r(30, 38),
              won: r(8, 28),
              drawn: r(3, 12),
              lost: r(4, 15),
              goalsFor: r(25, 90),
              goalsAgainst: r(15, 75),
              points: r(30, 90),
            },
          });
        }

        // Generate players (Strict 3 GK, 7 DEF, 9 MID, 5 FWD = 24 players)
        const staticTeam = staticData.find(st => st.team === teamName);
        const availableStaticPlayers = staticTeam ? [...staticTeam.players] : [];
        const availableInterPlayers = teamName === "Inter Milan" ? [...INTER_PLAYERS] : [];

        let EXACT_POSITIONS = [
          ...Array(3).fill(PlayerPosition.GOALKEEPER),
          ...Array(7).fill(PlayerPosition.DEFENDER),
          ...Array(9).fill(PlayerPosition.MIDFIELDER),
          ...Array(5).fill(PlayerPosition.FORWARD),
        ];

        if (staticTeam) {
          EXACT_POSITIONS = availableStaticPlayers.map(p => p.position as PlayerPosition);
        }

        for (let pi = 0; pi < EXACT_POSITIONS.length; pi++) {
          const playerId = faker.string.uuid();
          const targetPosition = EXACT_POSITIONS[pi];

          let staticPlayer = null;
          if (staticTeam) {
            const matchIdx = availableStaticPlayers.findIndex(p => p.position === targetPosition);
            if (matchIdx !== -1) {
              staticPlayer = availableStaticPlayers.splice(matchIdx, 1)[0];
            } else if (availableStaticPlayers.length > 0) {
              staticPlayer = availableStaticPlayers.splice(0, 1)[0];
            }
          } else if (teamName === "Inter Milan") {
            const matchIdx = availableInterPlayers.findIndex(p => p.position === targetPosition);
            if (matchIdx !== -1) {
              staticPlayer = availableInterPlayers.splice(matchIdx, 1)[0];
            } else if (availableInterPlayers.length > 0) {
              staticPlayer = availableInterPlayers.splice(0, 1)[0];
            }
          }

          const namePool = PLAYER_NAMES[sport as keyof typeof PLAYER_NAMES] ?? [];
          const usedIdx = (ti * 24 + pi) % (namePool.length || 1);

          const fullName = staticPlayer ? staticPlayer.name : (namePool.length > 0 && pi < 4
            ? `${namePool[usedIdx]} ${faker.helpers.arrayElement(["Jr.", "", "", ""])}`
              .trim().replace(/  +/g, " ")
            : faker.person.fullName({ sex: 'male' }));
          
          const position = targetPosition;
          const age = r(17, 40);
          const currentValue = r(100, 200000);

          const maleTops = ['shortHair', 'dreads01', 'dreads02', 'frizzle', 'shaggy', 'shaggyMullet', 'shortCurly', 'shortFlat', 'shortRound', 'shortWaved', 'theCaesar', 'theCaesarAndSidePart'].join(',');
          const clothing = ['blazerAndShirt', 'blazerAndSweater', 'collarAndSweater', 'graphicShirt', 'hoodie', 'shirtCrewNeck', 'shirtScoopNeck', 'shirtVNeck'].join(',');
          const facialHair = 'blank,beardMedium,beardLight,moustacheMagnum';
          
          // Unique player bust using restricted DiceBear 'avataaars' style
          let avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(fullName)}&backgroundColor=0d1117,111827&top=${maleTops}&clothing=${clothing}&facialHair=${facialHair}&facialHairProbability=30&skinColor=614335,ae5d29,d08b5b,edb98a,f8d25c,fd9841,ffdbb4`;
          if (staticPlayer) {
            avatarUrl = staticPlayer.image;
          } else {
            avatarUrl = "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png";
          }

            const MAJOR_NATIONS = ["Англія", "Іспанія", "Франція", "Італія", "Німеччина", "Бразилія", "Аргентина", "Нідерланди", "Португалія"];
            let newNat = leagueData.country;
            if (Math.random() < 0.3) {
              newNat = MAJOR_NATIONS[Math.floor(Math.random() * MAJOR_NATIONS.length)];
            }
            
            playerBatch.push({
            id: playerId,
            name: fullName,
            slug: `${faker.helpers.slugify(fullName).toLowerCase()}-${faker.string.alphanumeric(6)}`,
            position,
            nationality: newNat,
            shirtNumber: r(1, 99),
            height: r(165, 215),
            weight: r(60, 115),
            marketValue: currentValue,
            image: avatarUrl,
            bio: `${fullName} — професійний спортсмен, що виступає за ${teamName}.`,
            teamId: team.id,
            extendedData: {
              overallRating: r(60, 97),
              detailedAttributes: generateDetailedAttributes(sportType, position),
              marketValueHistory: generateMarketValueHistory(currentValue, age),
              injuries: generateInjuries(),
              transfers: REAL_TRANSFERS[fullName] ?? generateTransfers(teamName),
              achievements: r(0, 1) === 1 ? [] : [
                faker.helpers.arrayElement(['Чемпіон ліги', 'Кубок країни', 'Суперкубок', 'Ліга чемпіонів', 'Найкращий гравець місяця']),
              ].filter(Boolean),
            } as unknown as Prisma.InputJsonValue,
          });

          statsBatch.push({
            id: faker.string.uuid(),
            seasonName: "2024/25",
            playerId,
            appearances: r(5, sport === "FOOTBALL" ? 38 : sport === "BASKETBALL" ? 82 : sport === "HOCKEY" ? 82 : 20),
            minutesPlayed: r(100, 3500),
            goals: r(0, sport === "FOOTBALL" ? 30 : 25),
            assists: r(0, 20),
          });

          if (playerBatch.length >= BATCH_SIZE) {
            await flushBatches();
          }
        }
      }

      for (const s of createdSeasons) {
        const matchesBatch = [];
        for (let m = 0; m < 5; m++) {
          if (leagueTeams.length < 2) break;
          const t1 = leagueTeams[Math.floor(Math.random() * leagueTeams.length)];
          const t2 = leagueTeams[Math.floor(Math.random() * leagueTeams.length)];
          if (t1 !== t2) {
            matchesBatch.push({
              id: faker.string.uuid(),
              sportType: sportType,
              status: MatchStatus.FINISHED,
              leagueId: league.id,
              seasonId: s.id,
              homeTeamId: t1,
              awayTeamId: t2,
              homeScore: r(0, 5),
              awayScore: r(0, 5),
              minute: 90,
              startTime: new Date(s.startDate.getTime() + r(10, 200) * 86400000),
              isLiveHighlight: false,
            });
          }
        }
        if (matchesBatch.length > 0) {
          await prisma.match.createMany({ data: matchesBatch, skipDuplicates: true });
        }
      }

      process.stdout.write(".");
    }
  }

  await flushBatches();
  console.log("\n\n✅ Seeding completed!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
