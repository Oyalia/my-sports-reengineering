import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { faker } from '@faker-js/faker';
const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

async function main() {
  const otherLeagues = await prisma.league.findMany({
    where: { sportType: { in: ['BASKETBALL', 'HOCKEY', 'TENNIS'] } },
    include: { teams: true, seasons: true }
  });

  for (const league of otherLeagues) {
    if (!league.seasons[0]) continue;
    const season = league.seasons[0];
    
    // clear existing standings just in case
    await prisma.standing.deleteMany({ where: { seasonId: season.id } });
    
    const standingsBatch = league.teams.map((team, ti) => {
      const isBasketball = league.sportType === 'BASKETBALL';
      return {
        id: faker.string.uuid(),
        position: ti + 1,
        teamId: team.id,
        seasonId: season.id,
        played: r(30, 82),
        won: r(10, 60),
        drawn: isBasketball ? 0 : r(0, 10),
        lost: r(10, 60),
        goalsFor: isBasketball ? r(3000, 9000) : r(80, 300),
        goalsAgainst: isBasketball ? r(3000, 9000) : r(80, 300),
        points: r(40, 120),
      };
    }).sort((a, b) => b.points - a.points);
    
    // Re-assign positions
    standingsBatch.forEach((s, idx) => {
      s.position = idx + 1;
    });

    if (standingsBatch.length > 0) {
      await prisma.standing.createMany({ data: standingsBatch });
      console.log(`Restored standings for ${league.name}`);
    }
  }
  console.log("Done!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
