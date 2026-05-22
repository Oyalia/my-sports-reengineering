import { PrismaClient, SportType, MatchStatus, PlayerPosition, NewsCategory } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { newsArticles } from "../lib/news-data";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// ─── Real Sports Data ────────────────────────────────────────────────────────

const LEAGUES = [
  // Football
  { id: "epl", name: "Premier League", shortName: "EPL", country: "Англія", countryCode: "GB",
    logo: "https://upload.wikimedia.org/wikipedia/en/f/f2/Premier_League_Logo.svg",
    sportType: SportType.FOOTBALL, isPinned: true },
  { id: "laliga", name: "La Liga", shortName: "LaLiga", country: "Іспанія", countryCode: "ES",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/LaLiga_Santander.svg/320px-LaLiga_Santander.svg.png",
    sportType: SportType.FOOTBALL, isPinned: true },
  { id: "ucl", name: "Ліга Чемпіонів", shortName: "UCL", country: "Європа", countryCode: "EU",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/b/bf/UEFA_Champions_League_logo_2.svg/400px-UEFA_Champions_League_logo_2.svg.png",
    sportType: SportType.FOOTBALL, isPinned: true },
  { id: "bundesliga", name: "Bundesliga", shortName: "BL", country: "Німеччина", countryCode: "DE",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/320px-Bundesliga_logo_%282017%29.svg.png",
    sportType: SportType.FOOTBALL, isPinned: false },
  { id: "seriea", name: "Serie A", shortName: "SA", country: "Італія", countryCode: "IT",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e1/Serie_A_logo_%282019%29.svg/240px-Serie_A_logo_%282019%29.svg.png",
    sportType: SportType.FOOTBALL, isPinned: false },
  { id: "upl", name: "УПЛ", shortName: "УПЛ", country: "Україна", countryCode: "UA",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/6/69/Ukrainian_Premier_League_logo.svg/200px-Ukrainian_Premier_League_logo.svg.png",
    sportType: SportType.FOOTBALL, isPinned: false },
  // Basketball
  { id: "nba", name: "NBA", shortName: "NBA", country: "США", countryCode: "US",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/0/03/National_Basketball_Association_logo.svg/400px-National_Basketball_Association_logo.svg.png",
    sportType: SportType.BASKETBALL, isPinned: true },
  { id: "euroleague", name: "EuroLeague", shortName: "EL", country: "Європа", countryCode: "EU",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/2/2a/EuroLeague_Basketball_logo.svg/400px-EuroLeague_Basketball_logo.svg.png",
    sportType: SportType.BASKETBALL, isPinned: false },
  // Tennis
  { id: "atp-tour", name: "ATP Tour", shortName: "ATP", country: "Світ", countryCode: "WW",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/ATP_logo_2019.svg/400px-ATP_logo_2019.svg.png",
    sportType: SportType.TENNIS, isPinned: true },
  { id: "wimbledon", name: "Wimbledon", shortName: "WIM", country: "Великобританія", countryCode: "GB",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/72/Wimbledon_Championships_logo.svg/300px-Wimbledon_Championships_logo.svg.png",
    sportType: SportType.TENNIS, isPinned: false },
  // Hockey
  { id: "nhl", name: "NHL", shortName: "NHL", country: "Пн. Америка", countryCode: "NA",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/3/3a/05_NHL_Shield.svg/400px-05_NHL_Shield.svg.png",
    sportType: SportType.HOCKEY, isPinned: true },
  // Formula 1
  { id: "f1-2024", name: "Formula 1", shortName: "F1", country: "Світ", countryCode: "WW",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/F1.svg/400px-F1.svg.png",
    sportType: SportType.FORMULA1, isPinned: true },
];

interface TeamData {
  id: string; name: string; shortName: string; logo: string;
  country: string; city: string; stadium: string; foundedYear: number;
  website?: string;
}

const TEAMS: Record<string, TeamData[]> = {
  epl: [
    { id: "manchester-city", name: "Manchester City", shortName: "MCI",
      logo: "https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg",
      country: "Англія", city: "Манчестер", stadium: "Etihad Stadium", foundedYear: 1880 },
    { id: "arsenal", name: "Arsenal", shortName: "ARS",
      logo: "https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg",
      country: "Англія", city: "Лондон", stadium: "Emirates Stadium", foundedYear: 1886 },
    { id: "liverpool", name: "Liverpool", shortName: "LIV",
      logo: "https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg",
      country: "Англія", city: "Ліверпуль", stadium: "Anfield", foundedYear: 1892 },
    { id: "chelsea", name: "Chelsea", shortName: "CHE",
      logo: "https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg",
      country: "Англія", city: "Лондон", stadium: "Stamford Bridge", foundedYear: 1905 },
  ],
  laliga: [
    { id: "real-madrid", name: "Real Madrid", shortName: "RMA",
      logo: "https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg",
      country: "Іспанія", city: "Мадрид", stadium: "Santiago Bernabéu", foundedYear: 1902 },
    { id: "barcelona", name: "FC Barcelona", shortName: "BAR",
      logo: "https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_%28crest%29.svg",
      country: "Іспанія", city: "Барселона", stadium: "Camp Nou", foundedYear: 1899 },
    { id: "atletico-madrid", name: "Atlético Madrid", shortName: "ATM",
      logo: "https://upload.wikimedia.org/wikipedia/en/f/f4/Atletico_Madrid_2017_logo.svg",
      country: "Іспанія", city: "Мадрид", stadium: "Civitas Metropolitano", foundedYear: 1903 },
  ],
  bundesliga: [
    { id: "bayern-munich", name: "Bayern Munich", shortName: "BAY",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/FC_Bayern_M%C3%BCnchen_logo_%282002%E2%80%932017%29.svg/400px-FC_Bayern_M%C3%BCnchen_logo_%282002%E2%80%932017%29.svg.png",
      country: "Німеччина", city: "Мюнхен", stadium: "Allianz Arena", foundedYear: 1900 },
    { id: "borussia-dortmund", name: "Borussia Dortmund", shortName: "BVB",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Borussia_Dortmund_logo.svg/400px-Borussia_Dortmund_logo.svg.png",
      country: "Німеччина", city: "Дортмунд", stadium: "Signal Iduna Park", foundedYear: 1909 },
  ],
  upl: [
    { id: "shakhtar", name: "Шахтар Донецьк", shortName: "ШАХ",
      logo: "https://upload.wikimedia.org/wikipedia/en/thumb/a/ae/FC_Shakhtar_Donetsk.svg/200px-FC_Shakhtar_Donetsk.svg.png",
      country: "Україна", city: "Донецьк", stadium: "Донбас Арена", foundedYear: 1936 },
    { id: "dynamo-kyiv", name: "Динамо Київ", shortName: "ДИН",
      logo: "https://upload.wikimedia.org/wikipedia/en/thumb/9/9e/FC_Dynamo_Kyiv.svg/200px-FC_Dynamo_Kyiv.svg.png",
      country: "Україна", city: "Київ", stadium: "НСК Олімпійський", foundedYear: 1927 },
  ],
  nba: [
    { id: "la-lakers", name: "Los Angeles Lakers", shortName: "LAL",
      logo: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Los_Angeles_Lakers_logo.svg",
      country: "США", city: "Лос-Анджелес", stadium: "Crypto.com Arena", foundedYear: 1947 },
    { id: "golden-state-warriors", name: "Golden State Warriors", shortName: "GSW",
      logo: "https://upload.wikimedia.org/wikipedia/en/0/01/Golden_State_Warriors_logo.svg",
      country: "США", city: "Сан-Франциско", stadium: "Chase Center", foundedYear: 1946 },
    { id: "chicago-bulls", name: "Chicago Bulls", shortName: "CHI",
      logo: "https://upload.wikimedia.org/wikipedia/en/6/67/Chicago_Bulls_logo.svg",
      country: "США", city: "Чикаго", stadium: "United Center", foundedYear: 1966 },
  ],
};

interface PlayerData {
  name: string; position: PlayerPosition; nationality: string;
  shirtNumber: number; height: number; weight: number; marketValue: number;
  bio?: string;
  stats: {
    goals: number; assists: number; appearances: number; minutesPlayed: number;
    yellowCards: number; redCards: number;
    xG?: number; xA?: number; passAccuracy?: number;
    cleanSheets?: number; saves?: number;
    points?: number; rebounds?: number;
  };
}

const PLAYERS: Record<string, PlayerData[]> = {
  "manchester-city": [
    { name: "Ерлінг Голанд", position: PlayerPosition.FORWARD, nationality: "Норвегія",
      shirtNumber: 9, height: 194, weight: 88, marketValue: 180000,
      bio: "Найкращий бомбардир АПЛ, рекордсмен за кількістю голів в одному сезоні.",
      stats: { goals: 27, assists: 5, appearances: 28, minutesPlayed: 2390, yellowCards: 2, redCards: 0, xG: 24.5, xA: 3.2, passAccuracy: 72.3 } },
    { name: "Кевін Де Брейне", position: PlayerPosition.MIDFIELDER, nationality: "Бельгія",
      shirtNumber: 17, height: 181, weight: 70, marketValue: 70000,
      bio: "Один з найкращих плеймейкерів світу, лідер Manchester City.",
      stats: { goals: 4, assists: 15, appearances: 20, minutesPlayed: 1650, yellowCards: 3, redCards: 0, xG: 3.1, xA: 11.8, passAccuracy: 88.7 } },
    { name: "Рубен Діаш", position: PlayerPosition.DEFENDER, nationality: "Португалія",
      shirtNumber: 3, height: 187, weight: 76, marketValue: 80000,
      stats: { goals: 1, assists: 2, appearances: 26, minutesPlayed: 2280, yellowCards: 4, redCards: 0, passAccuracy: 91.2 } },
    { name: "Едерсон", position: PlayerPosition.GOALKEEPER, nationality: "Бразилія",
      shirtNumber: 31, height: 188, weight: 87, marketValue: 40000,
      stats: { goals: 0, assists: 0, appearances: 26, minutesPlayed: 2340, yellowCards: 1, redCards: 0, cleanSheets: 12, saves: 68, passAccuracy: 74.1 } },
  ],
  "real-madrid": [
    { name: "Кіліан Мбаппе", position: PlayerPosition.FORWARD, nationality: "Франція",
      shirtNumber: 9, height: 182, weight: 73, marketValue: 200000,
      bio: "Найшвидший гравець світу, зірка Real Madrid і збірної Франції.",
      stats: { goals: 22, assists: 9, appearances: 29, minutesPlayed: 2450, yellowCards: 2, redCards: 0, xG: 18.7, xA: 6.3, passAccuracy: 82.5 } },
    { name: "Вінісіус Жуніор", position: PlayerPosition.FORWARD, nationality: "Бразилія",
      shirtNumber: 7, height: 176, weight: 73, marketValue: 180000,
      bio: "Магічний дриблер і ключовий гравець Real Madrid.",
      stats: { goals: 16, assists: 11, appearances: 27, minutesPlayed: 2180, yellowCards: 5, redCards: 0, xG: 12.4, xA: 8.9, passAccuracy: 79.8 } },
    { name: "Лука Модрич", position: PlayerPosition.MIDFIELDER, nationality: "Хорватія",
      shirtNumber: 10, height: 172, weight: 66, marketValue: 12000,
      bio: "Легенда Real Madrid, Золотий М'яч 2018, найкращий хавбек покоління.",
      stats: { goals: 3, assists: 7, appearances: 22, minutesPlayed: 1650, yellowCards: 3, redCards: 0, xG: 2.1, xA: 5.4, passAccuracy: 90.3 } },
    { name: "Тібо Куртуа", position: PlayerPosition.GOALKEEPER, nationality: "Бельгія",
      shirtNumber: 1, height: 199, weight: 96, marketValue: 50000,
      stats: { goals: 0, assists: 0, appearances: 18, minutesPlayed: 1620, yellowCards: 0, redCards: 0, cleanSheets: 9, saves: 52 } },
  ],
  "liverpool": [
    { name: "Мохамед Салах", position: PlayerPosition.FORWARD, nationality: "Єгипет",
      shirtNumber: 11, height: 175, weight: 71, marketValue: 65000,
      bio: "Король Анфілду, рекордсмен Liverpool за голами в АПЛ.",
      stats: { goals: 19, assists: 13, appearances: 31, minutesPlayed: 2640, yellowCards: 1, redCards: 0, xG: 16.8, xA: 9.7, passAccuracy: 80.4 } },
    { name: "Тrent Александер-Арнольд", position: PlayerPosition.DEFENDER, nationality: "Англія",
      shirtNumber: 66, height: 175, weight: 69, marketValue: 80000,
      stats: { goals: 5, assists: 14, appearances: 28, minutesPlayed: 2380, yellowCards: 2, redCards: 0, xA: 11.2, passAccuracy: 85.6 } },
  ],
  "la-lakers": [
    { name: "Леброн Джеймс", position: PlayerPosition.FORWARD, nationality: "США",
      shirtNumber: 23, height: 206, weight: 113, marketValue: 50000,
      bio: "GOAT. Чотириразовий чемпіон НБА, рекордсмен за набраними очками в історії ліги.",
      stats: { goals: 0, assists: 0, appearances: 55, minutesPlayed: 1900, yellowCards: 0, redCards: 0, points: 25, rebounds: 8 } },
    { name: "Ентоні Девіс", position: PlayerPosition.FORWARD, nationality: "США",
      shirtNumber: 3, height: 208, weight: 115, marketValue: 40000,
      bio: "Домінуючий великий гравець з унікальним поєднанням атаки і захисту.",
      stats: { goals: 0, assists: 0, appearances: 50, minutesPlayed: 1700, yellowCards: 0, redCards: 0, points: 24, rebounds: 12 } },
  ],
  "shakhtar": [
    { name: "Михайло Мудрик", position: PlayerPosition.FORWARD, nationality: "Україна",
      shirtNumber: 15, height: 176, weight: 68, marketValue: 50000,
      bio: "Найталановитіший молодий гравець України, зірка Chelsea.",
      stats: { goals: 4, assists: 5, appearances: 15, minutesPlayed: 1020, yellowCards: 1, redCards: 0, xG: 3.2, xA: 3.9, passAccuracy: 78.4 } },
    { name: "Геогрій Судаков", position: PlayerPosition.MIDFIELDER, nationality: "Україна",
      shirtNumber: 10, height: 178, weight: 70, marketValue: 40000,
      bio: "Техничний плеймейкер Шахтаря і збірної України.",
      stats: { goals: 8, assists: 10, appearances: 22, minutesPlayed: 1850, yellowCards: 3, redCards: 0, xG: 5.4, xA: 7.8, passAccuracy: 84.2 } },
  ],
};

// ─── Seeder Main ────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Starting seeding with real sports data...");

  // 1. Clean
  console.log("🧹 Cleaning old data...");
  await prisma.followedPlayer.deleteMany();
  await prisma.followedTeam.deleteMany();
  await prisma.favoriteMatch.deleteMany();
  await prisma.standing.deleteMany();
  await prisma.playerStats.deleteMany();
  await prisma.match.deleteMany();
  await prisma.newsArticle.deleteMany();
  await prisma.coach.deleteMany();
  await prisma.player.deleteMany();
  await prisma.season.deleteMany();
  await prisma.team.deleteMany();
  await prisma.league.deleteMany();
  await prisma.sportEntity.deleteMany();

  // 2. Sports
  console.log("🏅 Seeding sport entities...");
  const sports = [
    { name: "Футбол", type: SportType.FOOTBALL, slug: "football", icon: "⚽" },
    { name: "Баскетбол", type: SportType.BASKETBALL, slug: "basketball", icon: "🏀" },
    { name: "Теніс", type: SportType.TENNIS, slug: "tennis", icon: "🎾" },
    { name: "Хокей", type: SportType.HOCKEY, slug: "hockey", icon: "🏒" },
    { name: "Волейбол", type: SportType.VOLLEYBALL, slug: "volleyball", icon: "🏐" },
    { name: "Гандбол", type: SportType.HANDBALL, slug: "handball", icon: "🤾" },
    { name: "Снукер", type: SportType.SNOOKER, slug: "snooker", icon: "🎱" },
    { name: "Формула 1", type: SportType.FORMULA1, slug: "formula1", icon: "🏎️" },
  ];
  const sportMap: Record<string, string> = {};
  for (const s of sports) {
    const entity = await prisma.sportEntity.create({ data: s });
    sportMap[s.type] = entity.id;
  }

  // 3. Leagues + Seasons
  console.log("🏆 Seeding leagues...");
  const seasonMap: Record<string, string> = {};
  for (const lg of LEAGUES) {
    await prisma.league.create({
      data: {
        id: lg.id, name: lg.name, shortName: lg.shortName, country: lg.country,
        countryCode: lg.countryCode, logo: lg.logo, isPinned: lg.isPinned,
        sportType: lg.sportType, sportId: sportMap[lg.sportType],
      },
    });
    const season = await prisma.season.create({
      data: {
        name: "2024/25", startDate: new Date("2024-08-15"),
        endDate: new Date("2025-05-30"), isCurrent: true, leagueId: lg.id,
      },
    });
    seasonMap[lg.id] = season.id;
  }

  // 4. Teams, Coaches, Players, Stats, Standings
  console.log("👥 Seeding teams and players...");
  let standingPos = 1;

  for (const [leagueId, teams] of Object.entries(TEAMS)) {
    standingPos = 1;
    for (const t of teams) {
      // Create team
      await prisma.team.create({
        data: {
          id: t.id, name: t.name, shortName: t.shortName, slug: t.id,
          logo: t.logo, country: t.country, city: t.city,
          stadium: t.stadium, foundedYear: t.foundedYear,
          website: t.website ?? `https://www.${t.id.replace(/-/g, "")}.com`,
          leagues: { connect: { id: leagueId } },
        },
      });

      // Coach
      await prisma.coach.create({
        data: {
          name: `Головний тренер ${t.name}`, nationality: t.country,
          birthDate: new Date("1970-06-01"), teamId: t.id,
        },
      });

      // Players
      const teamPlayers = PLAYERS[t.id] ?? [];
      for (const p of teamPlayers) {
        const player = await prisma.player.create({
          data: {
            name: p.name, slug: `${p.name.toLowerCase().replace(/\s+/g, "-")}-${t.id}`,
            position: p.position, nationality: p.nationality, shirtNumber: p.shirtNumber,
            height: p.height, weight: p.weight, marketValue: p.marketValue,
            bio: p.bio, teamId: t.id,
          },
        });
        await prisma.playerStats.create({
          data: {
            seasonName: "2024/25", playerId: player.id,
            appearances: p.stats.appearances, minutesPlayed: p.stats.minutesPlayed,
            goals: p.stats.goals, assists: p.stats.assists,
            yellowCards: p.stats.yellowCards, redCards: p.stats.redCards,
            xG: p.stats.xG, xA: p.stats.xA, passAccuracy: p.stats.passAccuracy,
            cleanSheets: p.stats.cleanSheets, saves: p.stats.saves,
            points: p.stats.points, rebounds: p.stats.rebounds,
          },
        });
      }

      // Standings
      const won = 10 - standingPos + Math.floor(Math.random() * 5);
      const lost = standingPos + Math.floor(Math.random() * 3);
      const drawn = 5 - Math.floor(Math.random() * 3);
      const played = won + lost + drawn;
      if (seasonMap[leagueId]) {
        await prisma.standing.create({
          data: {
            position: standingPos++, teamId: t.id, seasonId: seasonMap[leagueId],
            played, won, drawn, lost,
            goalsFor: won * 2 + Math.floor(Math.random() * 15),
            goalsAgainst: lost * 1 + Math.floor(Math.random() * 10),
            goalDifference: won * 2 - lost,
            points: won * 3 + drawn,
            form: "WWDLW",
          },
        });
      }
    }
  }

  // 5. Sample Matches
  console.log("⚽ Seeding matches...");
  const eplTeams = TEAMS.epl;
  if (eplTeams && eplTeams.length >= 2 && seasonMap.epl) {
    await prisma.match.create({
      data: {
        sportType: SportType.FOOTBALL, status: MatchStatus.FINISHED,
        leagueId: "epl", seasonId: seasonMap.epl,
        homeTeamId: "manchester-city", awayTeamId: "arsenal",
        homeScore: 3, awayScore: 1, round: "Тур 28",
        venue: "Etihad Stadium", startTime: new Date("2025-03-15T15:00:00Z"),
      },
    });
    await prisma.match.create({
      data: {
        sportType: SportType.FOOTBALL, status: MatchStatus.FINISHED,
        leagueId: "epl", seasonId: seasonMap.epl,
        homeTeamId: "liverpool", awayTeamId: "chelsea",
        homeScore: 2, awayScore: 0, round: "Тур 29",
        venue: "Anfield", startTime: new Date("2025-03-22T17:30:00Z"),
      },
    });
    await prisma.match.create({
      data: {
        sportType: SportType.FOOTBALL, status: MatchStatus.SCHEDULED,
        leagueId: "epl", seasonId: seasonMap.epl,
        homeTeamId: "arsenal", awayTeamId: "liverpool",
        round: "Тур 35", venue: "Emirates Stadium",
        startTime: new Date("2025-05-10T14:00:00Z"),
      },
    });
  }

  const laligaTeams = TEAMS.laliga;
  if (laligaTeams && laligaTeams.length >= 2 && seasonMap.laliga) {
    await prisma.match.create({
      data: {
        sportType: SportType.FOOTBALL, status: MatchStatus.FINISHED,
        leagueId: "laliga", seasonId: seasonMap.laliga,
        homeTeamId: "real-madrid", awayTeamId: "barcelona",
        homeScore: 2, awayScore: 1, round: "El Clásico",
        venue: "Santiago Bernabéu", startTime: new Date("2025-04-05T20:00:00Z"),
      },
    });
  }

  // 6. News
  console.log("📰 Seeding news...");
  const catMap: Record<string, NewsCategory> = {
    football: NewsCategory.FOOTBALL, basketball: NewsCategory.BASKETBALL,
    tennis: NewsCategory.TENNIS, hockey: NewsCategory.HOCKEY,
    volleyball: NewsCategory.VOLLEYBALL, formula1: NewsCategory.FORMULA1,
    transfers: NewsCategory.TRANSFERS,
  };
  for (const article of newsArticles) {
    await prisma.newsArticle.create({
      data: {
        id: article.id, title: article.title, excerpt: article.excerpt,
        content: `Детальний аналітичний огляд: "${article.title}". Ключові моменти та статистика матчу.`,
        category: catMap[article.category] ?? NewsCategory.ALL,
        image: article.image, author: article.author,
        publishedAt: new Date(article.publishedAt),
        readTime: article.readTime, isBreaking: article.isBreaking ?? false,
        isFeatured: article.isFeatured ?? false, views: article.views, tags: article.tags,
      },
    });
  }

  console.log("✅ Seeding completed successfully!");
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
