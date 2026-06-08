import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');

import { prisma } from "../lib/prisma";

async function main() {
  const matches = await prisma.match.findMany({ take: 5 });
  if (matches.length > 0) {
    await prisma.match.update({ where: { id: matches[0].id }, data: { status: 'LIVE', minute: 12, homeScore: 1, awayScore: 0 } });
    await prisma.match.update({ where: { id: matches[1].id }, data: { status: 'LIVE', minute: 78, homeScore: 0, awayScore: 2 } });
    await prisma.match.update({ where: { id: matches[2].id }, data: { status: 'FINISHED', minute: 90, homeScore: 3, awayScore: 1 } });
    await prisma.match.update({ where: { id: matches[3].id }, data: { status: 'SCHEDULED', minute: null, homeScore: null, awayScore: null } });
  }
  console.log("Restored match statuses for UI testing.");
}

main().finally(() => process.exit(0));

