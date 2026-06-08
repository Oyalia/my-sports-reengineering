import "dotenv/config";
import { prisma } from "../lib/prisma";

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Generating past H2H matches...");
  
  const teams = await prisma.team.findMany({ include: { leagues: true } });
  if (teams.length < 2) return;

  const pastDates = [
    new Date("2024-11-15T19:00:00Z"),
    new Date("2025-02-20T20:00:00Z"),
    new Date("2025-09-10T18:00:00Z"),
    new Date("2023-12-05T21:00:00Z"),
  ];

  const league = await prisma.league.findFirst();
  if (!league) return;

  let createdCount = 0;

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const home = teams[i];
      const away = teams[j];

      // Create 2 past matches for each pair
      for (let k = 0; k < 2; k++) {
        const homeScore = randomInt(0, 3);
        const awayScore = randomInt(0, 3);
        
        const date = pastDates[randomInt(0, pastDates.length - 1)];

        await prisma.match.create({
          data: {
            sportType: "FOOTBALL",
            status: "FINISHED",
            leagueId: league.id,
            homeTeamId: k === 0 ? home.id : away.id,
            awayTeamId: k === 0 ? away.id : home.id,
            homeScore: k === 0 ? homeScore : awayScore,
            awayScore: k === 0 ? awayScore : homeScore,
            startTime: date,
            result: {
              create: {
                homeScore: k === 0 ? homeScore : awayScore,
                awayScore: k === 0 ? awayScore : homeScore,
                extendedStats: {},
              }
            }
          }
        });
        createdCount++;
      }
    }
  }

  console.log(`Generated ${createdCount} past H2H matches.`);
}

main().catch(console.error).finally();

