import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { UserRole } from '@prisma/client';

async function main() {
  const email = process.argv[2];
  const roleStr = process.argv[3];

  if (!email || !roleStr) {
    console.error("Usage: npx tsx scripts/set-role.ts <email> <ADMIN|CONTENT_MANAGER|USER>");
    
    // Fallback: list users
    const users = await prisma.user.findMany({ select: { email: true, role: true } });
    console.log("\nAvailable users:");
    users.forEach(u => console.log(`- ${u.email} [${u.role}]`));
    
    console.log("\nQuick command to make the first user ADMIN:");
    if (users.length > 0 && users[0].email) {
      console.log(`npx tsx scripts/set-role.ts ${users[0].email} ADMIN`);
    }
    return;
  }

  const role = roleStr as UserRole;
  if (!Object.values(UserRole).includes(role)) {
    return console.error("Invalid role. Must be ADMIN, CONTENT_MANAGER, or USER");
  }

  const user = await prisma.user.update({
    where: { email },
    data: { role }
  });

  console.log(`Successfully updated user ${user.email} to role ${user.role}`);
}

main().finally(() => prisma.$disconnect());
