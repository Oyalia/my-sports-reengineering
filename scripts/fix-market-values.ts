import 'dotenv/config';
import { prisma } from "../lib/prisma";
import { faker } from "@faker-js/faker";

async function fixMarketValues() {
  console.log("Starting market values fix...");
  const teams = await prisma.team.findMany({
    include: { players: true }
  });

  for (const team of teams) {
    if (!team.players || team.players.length === 0) continue;

    // Pick 1 to 3 random stars
    const numStars = faker.number.int({ min: 1, max: 3 });
    const shuffled = [...team.players].sort(() => Math.random() - 0.5);
    const stars = shuffled.slice(0, numStars);
    const standard = shuffled.slice(numStars);

    for (const player of team.players) {
      const isStar = stars.some(s => s.id === player.id);
      
      // Calculate new base market value in thousands (e.g. 80000 = 80M)
      let newValueInThousands = 0;
      if (isStar) {
        // 100M to 150M
        newValueInThousands = faker.number.int({ min: 100, max: 150 }) * 1000;
      } else {
        // 20M to 80M
        newValueInThousands = faker.number.int({ min: 20, max: 80 }) * 1000;
      }

      // Generate history
      // Start 5 years ago, ending at current year
      const history = [];
      const currentYear = new Date().getFullYear();
      let lastValue = newValueInThousands * faker.number.float({ min: 0.3, max: 0.6 }); // Started at 30-60% of current value

      for (let i = 5; i >= 0; i--) {
        const year = currentYear - i;
        const date = `${year}-06-01`;
        
        if (i === 0) {
          history.push({ date, value: newValueInThousands });
        } else {
          // Random fluctuation but generally trending up
          const change = lastValue * faker.number.float({ min: -0.1, max: 0.4 });
          lastValue = Math.max(1000, Math.round(lastValue + change));
          history.push({ date, value: lastValue });
        }
      }

      const ext = (player.extendedData as any) || {};
      ext.marketValueHistory = history;

      await prisma.player.update({
        where: { id: player.id },
        data: {
          marketValue: newValueInThousands,
          extendedData: ext
        }
      });
    }
    console.log(`Updated team: ${team.name} (${team.players.length} players, ${numStars} stars)`);
  }

  console.log("Finished updating market values!");
}

fixMarketValues().catch(console.error).finally(() => prisma.$disconnect());
