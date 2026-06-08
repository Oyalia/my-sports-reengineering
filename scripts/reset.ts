import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');

import { prisma } from "../lib/prisma";

async function main() {
  await prisma.match.updateMany({
    data: {
      status: "SCHEDULED",
      minute: null,
      homeScore: null,
      awayScore: null
    }
  });
  await prisma.matchEvent.deleteMany({});
  console.log("Matches reset to SCHEDULED.");
}

main().finally(() => process.exit(0));

