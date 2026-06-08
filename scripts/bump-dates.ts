import 'dotenv/config';
import { prisma } from '../lib/prisma';

async function run() {
  const res = await prisma.$executeRawUnsafe(`UPDATE matches SET "startTime" = "startTime" + interval '1 day' WHERE status = 'LIVE'`);
  console.log('Updated matches:', res);
}

run().finally(() => process.exit(0));

