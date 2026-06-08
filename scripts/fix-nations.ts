import { prisma } from "../lib/prisma";

const MAJOR_NATIONS = ["Англія", "Іспанія", "Франція", "Італія", "Німеччина", "Бразилія", "Аргентина", "Нідерланди", "Португалія"];

async function main() {
  console.log("Starting to fix nations and team logos...");

  // 1. Fix teams country (sync with their primary league)
  const teams = await prisma.team.findMany({
    include: {
      leagues: true,
      players: true,
    },
  });

  console.log(`Found ${teams.length} teams.`);

  for (const team of teams) {
    let teamCountry = team.country;

    if (team.leagues.length > 0) {
      // Pick first league
      const league = team.leagues[0];
      teamCountry = league.country;
    }

    // Generate new shape logo based on the team's name
    const newLogo = `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(team.name)}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`;

    await prisma.team.update({
      where: { id: team.id },
      data: { 
        country: teamCountry,
        logo: newLogo // Use shapes SVG for all teams
      },
    });

    // Fix players' nationality for this team
    for (const player of team.players) {
      // 70% chance to be from the league's country, 30% chance from MAJOR_NATIONS
      let newNat = teamCountry;
      if (Math.random() < 0.3) {
        newNat = MAJOR_NATIONS[Math.floor(Math.random() * MAJOR_NATIONS.length)];
      }

      await prisma.player.update({
        where: { id: player.id },
        data: {
          nationality: newNat,
        },
      });
    }
  }

  console.log("Successfully updated team logos, countries, and player nationalities.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

