import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const query = "John";
  const terms = query.split(/\s+/).filter(Boolean);
  const playerConditions = terms.map((term) => ({
    name: { contains: term, mode: "insensitive" as const },
  }));

  try {
    const players = await prisma.player.findMany({
      where: { AND: playerConditions },
      take: 2,
      select: {
        id: true,
        name: true,
        image: true,
        position: true,
        nationality: true,
        team: {
          select: { id: true, name: true, logo: true },
        },
      },
    });
    console.log(players);
  } catch(e) {
    console.error(e);
  }
}

main().finally(() => prisma.$disconnect());

