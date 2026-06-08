import 'dotenv/config';
import { prisma } from '../lib/prisma';

async function main() {
  console.log("Fetching players with placeholder images...");
  
  const result = await prisma.$executeRaw`
    UPDATE "players" 
    SET "image" = NULL 
    WHERE "image" LIKE '%dicebear.com%' OR "image" LIKE '%wikimedia%';
  `;
  
  console.log(`Updated ${result} players. Removed fake avatars.`);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());

