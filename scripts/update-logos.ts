import { prisma } from "../lib/prisma";

async function main() {
  const teams = await prisma.team.findMany({
    where: {
      logo: {
        contains: "initials/svg",
      },
    },
  });

  console.log(`Found ${teams.length} teams with initials logos.`);

  for (const team of teams) {
    const newLogo = `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(team.name)}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`;
    await prisma.team.update({
      where: { id: team.id },
      data: { logo: newLogo },
    });
  }

  console.log("Updated team logos to shapes!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

