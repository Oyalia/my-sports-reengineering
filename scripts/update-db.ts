import 'dotenv/config';
import { prisma } from '../lib/prisma';

async function main() {
  console.log("Updating teams countries...");
  const teams = await prisma.team.findMany({
    include: { leagues: true }
  });

  for (const team of teams) {
    if (team.country === 'International' && team.leagues.length > 0) {
      await prisma.team.update({
        where: { id: team.id },
        data: { country: team.leagues[0].country }
      });
    }
  }
  console.log("Teams updated.");

  console.log("Updating players images...");
  const players = await prisma.player.findMany({
    where: { image: { contains: 'Profile_avatar_placeholder_large' } }
  });

  console.log(`Found ${players.length} players to update...`);
  
  let count = 0;
  for (const player of players) {
    const avatarUrl = `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(player.name)}&backgroundColor=0d1117,111827`;
    await prisma.player.update({
      where: { id: player.id },
      data: { image: avatarUrl }
    });
    count++;
    if (count % 500 === 0) console.log(`Updated ${count} players...`);
  }

  console.log("Players updated.");
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());

