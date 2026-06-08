import { prisma } from "../lib/prisma";

async function main() {
  const team = await prisma.team.findFirst({
    include: { players: true }
  });
  console.log("Team:", team?.name);
  console.log("Team ID:", team?.id);
  console.log("Players count:", team?.players.length);
  if (team?.players.length) {
    const pId = team.players[0].id;
    console.log("First Player ID:", pId);
    
    // Now fetch that player like the app does
    const player = await prisma.player.findFirst({
      where: {
        OR: [
          { id: pId },
          { slug: pId }
        ]
      }
    });
    console.log("Player found?", !!player);
  }
}
main().finally(() => process.exit(0));

