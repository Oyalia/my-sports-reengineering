import { prisma } from "../lib/prisma";

async function main() {
  const standings = await prisma.standing.findMany();
  console.log("Total standings:", standings.length);

  const seasons = await prisma.season.findMany({ include: { standings: true } });
  for (const s of seasons) {
    const map = new Map();
    let hasDups = false;
    for (const st of s.standings) {
      if (map.has(st.teamId)) {
        hasDups = true;
      }
      map.set(st.teamId, true);
    }
    if (hasDups) {
      console.log(`Season ${s.id} has duplicate team in standings!`);
    }
  }

  const matches = await prisma.match.findMany();
  console.log("Total matches:", matches.length);
}

main().finally(() => prisma.$disconnect());

