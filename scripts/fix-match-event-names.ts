import 'dotenv/config';
import { prisma } from "../lib/prisma";

async function fixMatchEventNames() {
  console.log("Fixing match event names...");
  const events = await prisma.matchEvent.findMany({
    where: {
      OR: [
        { playerId: { not: null } },
        { player2Id: { not: null } }
      ]
    }
  });

  console.log(`Found ${events.length} events with players to fix.`);

  const players = await prisma.player.findMany({
    select: { id: true, name: true }
  });
  const playerMap = new Map<string, string>();
  for (const p of players) {
    playerMap.set(p.id, p.name);
  }

  let updatedCount = 0;

  for (const ev of events) {
    let changed = false;
    let dataToUpdate: any = {};

    if (ev.playerId) {
      const realName = playerMap.get(ev.playerId);
      if (realName && ev.playerName !== realName) {
        dataToUpdate.playerName = realName;
        changed = true;
      }
    }

    if (ev.player2Id) {
      const realName = playerMap.get(ev.player2Id);
      if (realName && ev.player2Name !== realName) {
        dataToUpdate.player2Name = realName;
        changed = true;
      }
    }

    if (changed) {
      await prisma.matchEvent.update({
        where: { id: ev.id },
        data: dataToUpdate
      });
      updatedCount++;
    }
  }

  console.log(`Successfully updated ${updatedCount} match events with correct player names!`);
}

fixMatchEventNames().catch(console.error).finally(() => prisma.$disconnect());
