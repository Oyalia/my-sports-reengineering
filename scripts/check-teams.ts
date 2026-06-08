import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const teams = await prisma.team.findMany({ include: { _count: { select: { players: true } } } });
  const zeroPlayers = teams.filter(t => t._count.players === 0);
  console.log(`Total teams: ${teams.length}`);
  console.log(`Teams with 0 players: ${zeroPlayers.length}`);
  
  if (zeroPlayers.length > 0) {
    console.log("Example team with 0 players:");
    console.log(zeroPlayers[0]);
  }
}

main().finally(() => prisma.$disconnect());

