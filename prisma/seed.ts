import { PrismaClient, SportType, MatchStatus, PlayerPosition, NewsCategory } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { newsArticles } from "../lib/news-data";
import { leaguesData } from "../lib/mock-data";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  console.log("🌱 Starting seeding...");

  // 1. Clean existing data in correct dependency order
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

  // 2. Seed Sport Entities
  console.log("⚽ Seeding Sport Entities...");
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

  const sportInstances: Record<string, any> = {};
  for (const s of sports) {
    const sport = await prisma.sportEntity.create({
      data: s,
    });
    sportInstances[s.type] = sport;
  }

  // 3. Seed Leagues and Seasons
  console.log("🏆 Seeding Leagues and Seasons...");
  const leaguesMap: Record<string, any> = {};
  const seasonMap: Record<string, any> = {};

  for (const leagueInfo of leaguesData) {
    // Map custom IDs if needed or keep mock-data IDs
    const sportType = SportType.FOOTBALL; // Mock data is football
    const sportEntity = sportInstances[sportType];

    const league = await prisma.league.create({
      data: {
        id: leagueInfo.id,
        name: leagueInfo.name,
        country: leagueInfo.country,
        countryCode: leagueInfo.countryCode,
        logo: `/logos/leagues/${leagueInfo.id}.png`,
        isPinned: leagueInfo.pinned || false,
        sportType: sportType,
        sportId: sportEntity.id,
      },
    });
    leaguesMap[league.id] = league;

    // Create current Season for this League
    const season = await prisma.season.create({
      data: {
        name: "2024/25",
        startDate: new Date("2024-08-15"),
        endDate: new Date("2025-05-30"),
        isCurrent: true,
        leagueId: league.id,
      },
    });
    seasonMap[league.id] = season;
  }

  // 4. Seed Teams, Players, Coaches, Standings & Player Stats
  console.log("👥 Seeding Teams, Players, Coaches and Stats...");
  const teamInstances: Record<string, any> = {};
  
  // Track all unique teams from mock data matches
  const uniqueTeams: Record<string, { id: string; name: string; shortName: string; leagueId: string }> = {};
  
  for (const leagueInfo of leaguesData) {
    for (const matchInfo of leagueInfo.matches) {
      uniqueTeams[matchInfo.homeTeam.id] = {
        id: matchInfo.homeTeam.id,
        name: matchInfo.homeTeam.name,
        shortName: matchInfo.homeTeam.shortName,
        leagueId: leagueInfo.id,
      };
      uniqueTeams[matchInfo.awayTeam.id] = {
        id: matchInfo.awayTeam.id,
        name: matchInfo.awayTeam.name,
        shortName: matchInfo.awayTeam.shortName,
        leagueId: leagueInfo.id,
      };
    }
  }

  // Position generation maps
  const footballPositions = [
    PlayerPosition.GOALKEEPER,
    PlayerPosition.DEFENDER,
    PlayerPosition.MIDFIELDER,
    PlayerPosition.FORWARD
  ];

  // Helper arrays for generating player names
  const firstNames = ["Андрій", "Михайло", "Олександр", "Сергій", "Володимир", "Дмитро", "Віталій", "Іван", "Роман", "Ярослав", "Артем", "Максим"];
  const lastNames = ["Шевченко", "Мудрик", "Циганков", "Зінченко", "Ярмоленко", "Забарний", "Довбик", "Судаков", "Миколенко", "Конопля", "Степаненко"];

  let playerCounter = 1;

  for (const teamId in uniqueTeams) {
    const t = uniqueTeams[teamId];
    
    // Create Team
    const team = await prisma.team.create({
      data: {
        id: t.id,
        name: t.name,
        shortName: t.shortName,
        slug: t.id,
        logo: `/logos/teams/${t.id}.png`,
        country: "Україна", // Default to Ukraine or map by league country
        city: "Спортивне Місто",
        stadium: `${t.name} Арена`,
        foundedYear: 1900 + Math.floor(Math.random() * 120),
        website: `https://www.${t.id}.com`,
        description: `Офіційний клуб спортивної аналітики ${t.name}.`,
        leagues: {
          connect: { id: t.leagueId }
        }
      },
    });
    teamInstances[t.id] = team;

    // Create Coach
    await prisma.coach.create({
      data: {
        name: `Тренер ${t.name}`,
        nationality: "Українець",
        birthDate: new Date("1975-04-12"),
        image: `/images/coaches/placeholder.png`,
        bio: `Досвідчений наставник команди ${t.name}.`,
        teamId: team.id,
      },
    });

    // Create 11 Players
    for (let i = 0; i < 11; i++) {
      const position = footballPositions[i % footballPositions.length];
      const pName = `${firstNames[(playerCounter + i) % firstNames.length]} ${lastNames[(playerCounter * i) % lastNames.length]}`;
      const height = 175 + Math.floor(Math.random() * 20);
      const weight = 68 + Math.floor(Math.random() * 15);
      const marketValue = 500 + Math.floor(Math.random() * 50000); // In thousands (500k to 50M)

      const player = await prisma.player.create({
        data: {
          name: pName,
          slug: `${pName.toLowerCase().replace(/\s+/g, "-")}-${playerCounter}`,
          position: position,
          nationality: "Україна",
          shirtNumber: (i + 1) === 1 ? 1 : (i + 2),
          height: height,
          weight: weight,
          marketValue: marketValue,
          bio: `Професійний гравець клубу ${t.name}.`,
          teamId: team.id,
        },
      });

      // Create Player Stats for 2024/25 Season
      await prisma.playerStats.create({
        data: {
          seasonName: "2024/25",
          playerId: player.id,
          appearances: 15 + Math.floor(Math.random() * 20),
          minutesPlayed: 1000 + Math.floor(Math.random() * 2000),
          goals: position === PlayerPosition.FORWARD ? 5 + Math.floor(Math.random() * 15) : Math.floor(Math.random() * 3),
          assists: position === PlayerPosition.MIDFIELDER ? 4 + Math.floor(Math.random() * 10) : Math.floor(Math.random() * 4),
          yellowCards: Math.floor(Math.random() * 6),
          redCards: Math.random() > 0.8 ? 1 : 0,
          cleanSheets: position === PlayerPosition.GOALKEEPER ? 5 + Math.floor(Math.random() * 10) : undefined,
          saves: position === PlayerPosition.GOALKEEPER ? 30 + Math.floor(Math.random() * 50) : undefined,
          xG: position === PlayerPosition.FORWARD ? 4.5 + Math.random() * 10 : Math.random(),
          xA: position === PlayerPosition.MIDFIELDER ? 3.2 + Math.random() * 8 : Math.random(),
          passAccuracy: 75.0 + Math.random() * 20.0,
        },
      });

      playerCounter++;
    }

    // Create Standings for 2024/25 Season
    const currentSeason = seasonMap[t.leagueId];
    if (currentSeason) {
      await prisma.standing.create({
        data: {
          position: 1 + Math.floor(Math.random() * 10),
          teamId: team.id,
          seasonId: currentSeason.id,
          played: 18,
          won: 8 + Math.floor(Math.random() * 6),
          drawn: Math.floor(Math.random() * 5),
          lost: Math.floor(Math.random() * 5),
          goalsFor: 25 + Math.floor(Math.random() * 20),
          goalsAgainst: 15 + Math.floor(Math.random() * 15),
          goalDifference: 10,
          points: 25 + Math.floor(Math.random() * 25),
          form: "WWDLD",
        },
      });
    }
  }

  // 5. Seed Matches
  console.log("⚽ Seeding Matches...");
  for (const leagueInfo of leaguesData) {
    const currentSeason = seasonMap[leagueInfo.id];
    
    for (const matchInfo of leagueInfo.matches) {
      // Parse Match Status
      let matchStatus: MatchStatus = MatchStatus.SCHEDULED;
      if (matchInfo.status === "live") matchStatus = MatchStatus.LIVE;
      else if (matchInfo.status === "finished") matchStatus = MatchStatus.FINISHED;
      else if (matchInfo.status === "halftime") matchStatus = MatchStatus.HALFTIME;

      await prisma.match.create({
        data: {
          id: matchInfo.id,
          sportType: SportType.FOOTBALL,
          status: matchStatus,
          leagueId: leagueInfo.id,
          seasonId: currentSeason ? currentSeason.id : null,
          homeTeamId: matchInfo.homeTeam.id,
          awayTeamId: matchInfo.awayTeam.id,
          homeScore: matchInfo.homeScore,
          awayScore: matchInfo.awayScore,
          minute: matchInfo.minute,
          round: "Тур " + (1 + Math.floor(Math.random() * 30)),
          venue: `${teamInstances[matchInfo.homeTeam.id]?.name} Арена`,
          startTime: new Date(),
          isLiveHighlight: matchInfo.isLiveHighlight || false,
        },
      });
    }
  }

  // 6. Seed News Articles
  console.log("📰 Seeding News Articles...");
  for (const article of newsArticles) {
    // Map NewsCategory enum
    let category: NewsCategory = NewsCategory.ALL;
    if (article.category === "football") category = NewsCategory.FOOTBALL;
    else if (article.category === "basketball") category = NewsCategory.BASKETBALL;
    else if (article.category === "tennis") category = NewsCategory.TENNIS;
    else if (article.category === "hockey") category = NewsCategory.HOCKEY;
    else if (article.category === "volleyball") category = NewsCategory.VOLLEYBALL;
    else if (article.category === "formula1") category = NewsCategory.FORMULA1;
    else if (article.category === "transfers") category = NewsCategory.TRANSFERS;

    await prisma.newsArticle.create({
      data: {
        id: article.id,
        title: article.title,
        excerpt: article.excerpt,
        content: `Це детальний аналітичний звіт про подію: "${article.title}". Тут наведено опис гри, ключові моменти матчу та експертні оцінки тренерів.`,
        category: category,
        image: article.image,
        author: article.author,
        publishedAt: new Date(article.publishedAt),
        readTime: article.readTime,
        isBreaking: article.isBreaking || false,
        isFeatured: article.isFeatured || false,
        views: article.views,
        tags: article.tags,
      },
    });
  }

  console.log("🏁 Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
