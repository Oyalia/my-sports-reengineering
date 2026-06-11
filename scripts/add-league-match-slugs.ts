import 'dotenv/config';
import { prisma } from "../lib/prisma";

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

async function addSlugs() {
  console.log("Adding slugs to leagues...");
  const leagues = await prisma.league.findMany();
  for (const league of leagues) {
    if (league.slug) continue;
    const slug = slugify(league.name) + '-' + league.id.slice(-4);
    await prisma.league.update({
      where: { id: league.id },
      data: { slug }
    });
  }
  console.log("Leagues updated!");

  console.log("Adding slugs to matches...");
  const matches = await prisma.match.findMany({
    include: { homeTeam: true, awayTeam: true }
  });
  let count = 0;
  for (const match of matches) {
    if (match.slug) continue;
    const dateStr = match.startTime ? new Date(match.startTime).toISOString().split('T')[0] : 'unknown';
    const slugBase = `${match.homeTeam.name}-vs-${match.awayTeam.name}-${dateStr}`;
    const slug = slugify(slugBase) + '-' + match.id.slice(-4);
    await prisma.match.update({
      where: { id: match.id },
      data: { slug }
    });
    count++;
    if (count % 100 === 0) console.log(`Updated ${count} matches`);
  }
  console.log("Matches updated!");
}

addSlugs().catch(console.error).finally(() => prisma.$disconnect());
