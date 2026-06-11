import 'dotenv/config';
import { prisma } from "../lib/prisma";
import { faker } from "@faker-js/faker";

async function fixPlayerStats() {
  console.log("Starting player stats fix...");
  const players = await prisma.player.findMany({
    include: { team: { select: { name: true } } }
  });

  const competitions = ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1", "Champions League"];

  for (const player of players) {
    const ext = (player.extendedData as any) || {};
    const careerStats = [];
    const currentYear = new Date().getFullYear();

    // 3-6 seasons
    const numSeasons = faker.number.int({ min: 3, max: 6 });

    for (let i = numSeasons - 1; i >= 0; i--) {
      const yearStr = `${currentYear - i - 1}/${(currentYear - i).toString().slice(2)}`;
      
      const apps = faker.number.int({ min: 10, max: 38 });
      const club = i === 0 ? (player.team?.name || "Unknown") : faker.helpers.arrayElement(["Old Club A", "Old Club B", "Youth Academy", player.team?.name || "Unknown"]);
      const comp = faker.helpers.arrayElement(competitions);

      let goals = 0;
      let assists = 0;
      let saves = 0;
      let penaltySaves = 0;
      let baseRating = 6.0;

      if (player.position === "GOALKEEPER") {
        saves = Math.floor(apps * faker.number.float({ min: 1.5, max: 4.5 }));
        penaltySaves = faker.number.int({ min: 0, max: 3 });
        baseRating = 6.2 + (saves / apps) * 0.3 + penaltySaves * 0.1;
      } else if (player.position === "DEFENDER") {
        goals = Math.floor(apps * faker.number.float({ min: 0, max: 0.1 }));
        assists = Math.floor(apps * faker.number.float({ min: 0, max: 0.15 }));
        baseRating = 6.3 + goals * 0.2 + assists * 0.1;
      } else if (player.position === "MIDFIELDER") {
        goals = Math.floor(apps * faker.number.float({ min: 0.05, max: 0.25 }));
        assists = Math.floor(apps * faker.number.float({ min: 0.1, max: 0.4 }));
        baseRating = 6.4 + goals * 0.15 + assists * 0.1;
      } else { // FORWARD
        goals = Math.floor(apps * faker.number.float({ min: 0.25, max: 0.8 }));
        assists = Math.floor(apps * faker.number.float({ min: 0.05, max: 0.3 }));
        baseRating = 6.5 + goals * 0.1 + assists * 0.05;
      }

      // Add random form variation
      baseRating += faker.number.float({ min: -0.3, max: 0.5 });
      // Clamp between 5.5 and 9.5
      baseRating = Math.max(5.5, Math.min(9.5, baseRating));

      careerStats.push({
        season: yearStr,
        club: club,
        competition: comp,
        apps: apps,
        goals: goals,
        assists: assists,
        saves: saves,
        penaltySaves: penaltySaves,
        rating: baseRating.toFixed(2),
      });
    }

    ext.careerStats = careerStats.reverse(); // Newest first

    await prisma.player.update({
      where: { id: player.id },
      data: { extendedData: ext }
    });
  }

  console.log(`Updated stats for ${players.length} players!`);
}

fixPlayerStats().catch(console.error).finally(() => prisma.$disconnect());
