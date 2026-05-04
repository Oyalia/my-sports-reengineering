import { PrismaClient, Sport, MatchStatus, NewsCategory } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { newsArticles } from "../lib/news-data";
import { leaguesData } from "../lib/mock-data";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  console.log("🌱 Starting seeding...");

  // 1. Clean existing data (optional, but good for idempotent seeding)
  // await prisma.newsArticle.deleteMany();
  // await prisma.match.deleteMany();
  // await prisma.team.deleteMany();
  // await prisma.league.deleteMany();

  // 2. Seed Leagues, Teams, and Matches
  for (const leagueData of leaguesData) {
    const league = await prisma.league.upsert({
      where: { id: leagueData.id },
      update: {},
      create: {
        id: leagueData.id,
        name: leagueData.name,
        country: leagueData.country,
        countryCode: leagueData.countryCode,
        flag: leagueData.flag,
        isPinned: leagueData.pinned || false,
        sport: Sport.FOOTBALL, // Defaulting to football for now as per leaguesData
      },
    });

    for (const matchData of leagueData.matches) {
      // Upsert Teams
      const homeTeam = await prisma.team.upsert({
        where: { id: matchData.homeTeam.id },
        update: {},
        create: {
          id: matchData.homeTeam.id,
          name: matchData.homeTeam.name,
          shortName: matchData.homeTeam.shortName,
        },
      });

      const awayTeam = await prisma.team.upsert({
        where: { id: matchData.awayTeam.id },
        update: {},
        create: {
          id: matchData.awayTeam.id,
          name: matchData.awayTeam.name,
          shortName: matchData.awayTeam.shortName,
        },
      });

      // Upsert Match
      await prisma.match.upsert({
        where: { id: matchData.id },
        update: {},
        create: {
          id: matchData.id,
          sport: Sport.FOOTBALL,
          status: matchData.status.toUpperCase() as MatchStatus,
          leagueId: league.id,
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          homeScore: matchData.homeScore,
          awayScore: matchData.awayScore,
          minute: matchData.minute,
          startTime: new Date(), // Mock date
          isLiveHighlight: matchData.isLiveHighlight || false,
        },
      });
    }
  }

  console.log("✅ Leagues, Teams, and Matches seeded.");

  // 3. Seed News Articles
  for (const article of newsArticles) {
    await prisma.newsArticle.upsert({
      where: { id: article.id },
      update: {},
      create: {
        id: article.id,
        title: article.title,
        excerpt: article.excerpt,
        category: article.category.toUpperCase() as NewsCategory,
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

  console.log("✅ News Articles seeded.");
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
