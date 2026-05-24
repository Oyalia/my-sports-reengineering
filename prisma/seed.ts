import { PrismaClient, SportType, MatchStatus, PlayerPosition, NewsCategory } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { newsArticles } from "../lib/news-data";
import { EXTENDED_PLAYERS } from "../lib/players-extended-data";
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
  // Basketball
  { id: "nba", name: "NBA", shortName: "NBA", country: "США", countryCode: "US",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/0/03/National_Basketball_Association_logo.svg/400px-National_Basketball_Association_logo.svg.png",
    sportType: SportType.BASKETBALL, isPinned: true },
  // Tennis
  { id: "atp-tour", name: "ATP Tour", shortName: "ATP", country: "Світ", countryCode: "WW",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/ATP_logo_2019.svg/400px-ATP_logo_2019.svg.png",
    sportType: SportType.TENNIS, isPinned: true },
  // Formula 1
  { id: "f1-2024", name: "Formula 1", shortName: "F1", country: "Світ", countryCode: "WW",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/F1.svg/400px-F1.svg.png",
    sportType: SportType.FORMULA1, isPinned: true },
];

interface TeamData {
  id: string; name: string; shortName: string; logo: string;
  country: string; city: string; stadium: string; foundedYear: number;
}

const TEAMS: Record<string, TeamData[]> = {
  epl: [
    { id: "manchester-city", name: "Manchester City", shortName: "MCI",
      logo: "https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg",
      country: "Англія", city: "Манчестер", stadium: "Etihad Stadium", foundedYear: 1880 },
    { id: "liverpool", name: "Liverpool", shortName: "LIV",
      logo: "https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg",
      country: "Англія", city: "Ліверпуль", stadium: "Anfield", foundedYear: 1892 },
  ],
  laliga: [
    { id: "real-madrid", name: "Real Madrid", shortName: "RMA",
      logo: "https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg",
      country: "Іспанія", city: "Мадрид", stadium: "Santiago Bernabéu", foundedYear: 1902 },
  ],
  nba: [
    { id: "la-lakers", name: "Los Angeles Lakers", shortName: "LAL",
      logo: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Los_Angeles_Lakers_logo.svg",
      country: "США", city: "Лос-Анджелес", stadium: "Crypto.com Arena", foundedYear: 1947 },
    { id: "golden-state-warriors", name: "Golden State Warriors", shortName: "GSW",
      logo: "https://upload.wikimedia.org/wikipedia/en/0/01/Golden_State_Warriors_logo.svg",
      country: "США", city: "Сан-Франциско", stadium: "Chase Center", foundedYear: 1946 },
  ],
  "atp-tour": [
    { id: "atp-stars", name: "ATP Stars", shortName: "ATP",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/ATP_logo_2019.svg/400px-ATP_logo_2019.svg.png",
      country: "Світ", city: "Лондон", stadium: "Wimbledon", foundedYear: 1972 },
  ],
  "f1-2024": [
    { id: "red-bull-racing", name: "Red Bull Racing", shortName: "RBR",
      logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e4/Red_Bull_Racing_Logo.svg/400px-Red_Bull_Racing_Logo.svg.png",
      country: "Австрія", city: "Мілтон Кінс", stadium: "Red Bull Ring", foundedYear: 2005 },
  ],
};

interface PlayerData {
  slug: string; name: string; position: PlayerPosition; nationality: string;
  shirtNumber: number; height: number; weight: number; marketValue: number;
  stats: {
    goals: number; assists: number; appearances: number; minutesPlayed: number;
    yellowCards: number; redCards: number;
  };
}

const PLAYERS: Record<string, PlayerData[]> = {
  "manchester-city": [
    { slug: "erling-haaland", name: "Ерлінг Голанд", position: PlayerPosition.FORWARD, nationality: "Норвегія",
      shirtNumber: 9, height: 194, weight: 88, marketValue: 180000,
      stats: { goals: 27, assists: 5, appearances: 28, minutesPlayed: 2390, yellowCards: 2, redCards: 0 } },
    { slug: "kevin-de-bruyne", name: "Кевін Де Брейне", position: PlayerPosition.MIDFIELDER, nationality: "Бельгія",
      shirtNumber: 17, height: 181, weight: 70, marketValue: 70000,
      stats: { goals: 4, assists: 15, appearances: 20, minutesPlayed: 1650, yellowCards: 3, redCards: 0 } },
  ],
  "liverpool": [
    { slug: "mohamed-salah", name: "Мохамед Салах", position: PlayerPosition.FORWARD, nationality: "Єгипет",
      shirtNumber: 11, height: 175, weight: 71, marketValue: 65000,
      stats: { goals: 19, assists: 13, appearances: 31, minutesPlayed: 2640, yellowCards: 1, redCards: 0 } },
  ],
  "real-madrid": [
    { slug: "kylian-mbappe", name: "Кіліан Мбаппе", position: PlayerPosition.FORWARD, nationality: "Франція",
      shirtNumber: 9, height: 182, weight: 73, marketValue: 200000,
      stats: { goals: 22, assists: 9, appearances: 29, minutesPlayed: 2450, yellowCards: 2, redCards: 0 } },
    { slug: "vinicius-junior", name: "Вінісіус Жуніор", position: PlayerPosition.FORWARD, nationality: "Бразилія",
      shirtNumber: 7, height: 176, weight: 73, marketValue: 180000,
      stats: { goals: 16, assists: 11, appearances: 27, minutesPlayed: 2180, yellowCards: 5, redCards: 0 } },
    { slug: "luka-modric", name: "Лука Модрич", position: PlayerPosition.MIDFIELDER, nationality: "Хорватія",
      shirtNumber: 10, height: 172, weight: 66, marketValue: 12000,
      stats: { goals: 3, assists: 7, appearances: 22, minutesPlayed: 1650, yellowCards: 3, redCards: 0 } },
  ],
  "la-lakers": [
    { slug: "lebron-james", name: "Леброн Джеймс", position: PlayerPosition.FORWARD, nationality: "США",
      shirtNumber: 23, height: 206, weight: 113, marketValue: 50000,
      stats: { goals: 0, assists: 0, appearances: 55, minutesPlayed: 1900, yellowCards: 0, redCards: 0 } },
  ],
  "golden-state-warriors": [
    { slug: "stephen-curry", name: "Стеф Каррі", position: PlayerPosition.MIDFIELDER, nationality: "США",
      shirtNumber: 30, height: 188, weight: 84, marketValue: 40000,
      stats: { goals: 0, assists: 0, appearances: 52, minutesPlayed: 1800, yellowCards: 0, redCards: 0 } },
  ],
  "atp-stars": [
    { slug: "novak-djokovic", name: "Новак Джокович", position: PlayerPosition.UNKNOWN, nationality: "Сербія",
      shirtNumber: 1, height: 188, weight: 77, marketValue: 0,
      stats: { goals: 0, assists: 0, appearances: 24, minutesPlayed: 0, yellowCards: 0, redCards: 0 } },
  ],
  "red-bull-racing": [
    { slug: "max-verstappen", name: "Макс Ферстаппен", position: PlayerPosition.UNKNOWN, nationality: "Нідерланди",
      shirtNumber: 1, height: 181, weight: 72, marketValue: 0,
      stats: { goals: 0, assists: 0, appearances: 24, minutesPlayed: 0, yellowCards: 0, redCards: 0 } },
  ],
};

// ─── Seeder Main ────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Starting seeding with real sports data (EXTENDED)...");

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

  // 4. Teams, Coaches, Players
  console.log("👥 Seeding teams and players...");

  for (const [leagueId, teams] of Object.entries(TEAMS)) {
    let standingPos = 1;
    for (const t of teams) {
      await prisma.team.create({
        data: {
          id: t.id, name: t.name, shortName: t.shortName, slug: t.id,
          logo: t.logo, country: t.country, city: t.city,
          stadium: t.stadium, foundedYear: t.foundedYear,
          leagues: { connect: { id: leagueId } },
        },
      });

      const teamPlayers = PLAYERS[t.id] ?? [];
      for (const p of teamPlayers) {
        // Find extended data
        const ext = EXTENDED_PLAYERS[p.slug];
        const extendedData = ext ? JSON.parse(JSON.stringify(ext)) : null;
        const image = ext?.image ?? null;
        const bio = ext?.bio ?? null;

        const player = await prisma.player.create({
          data: {
            name: p.name, slug: p.slug,
            position: p.position, nationality: p.nationality, shirtNumber: p.shirtNumber,
            height: p.height, weight: p.weight, marketValue: p.marketValue,
            image, bio, team: { connect: { id: t.id } },
            extendedData: extendedData as any,
          },
        });
        await prisma.playerStats.create({
          data: {
            seasonName: "2024/25", playerId: player.id,
            appearances: p.stats.appearances, minutesPlayed: p.stats.minutesPlayed,
            goals: p.stats.goals, assists: p.stats.assists,
            yellowCards: p.stats.yellowCards, redCards: p.stats.redCards,
          },
        });
      }

      if (seasonMap[leagueId]) {
        await prisma.standing.create({
          data: {
            position: standingPos++, teamId: t.id, seasonId: seasonMap[leagueId],
            played: 30, won: 20, drawn: 5, lost: 5,
            goalsFor: 60, goalsAgainst: 20, goalDifference: 40, points: 65,
          },
        });
      }
    }
  }

  // 5. News
  console.log("📰 Seeding news...");
  for (const article of newsArticles) {
    await prisma.newsArticle.create({
      data: {
        id: article.id, title: article.title, excerpt: article.excerpt,
        content: `Детальний аналітичний огляд: "${article.title}".`,
        category: NewsCategory.ALL, image: article.image, author: article.author,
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
