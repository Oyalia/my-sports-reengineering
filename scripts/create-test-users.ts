import 'dotenv/config';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const password = await bcrypt.hash('password123', 10);

  // Створюємо Адміна
  await prisma.user.upsert({
    where: { email: 'admin@mysports.com' },
    update: {
      password,
      role: 'ADMIN',
      name: 'Головний Адмін'
    },
    create: {
      email: 'admin@mysports.com',
      name: 'Головний Адмін',
      password,
      role: 'ADMIN'
    }
  });
  console.log('✅ Created/Updated ADMIN: admin@mysports.com / password123');

  // Створюємо Контент Менеджера
  await prisma.user.upsert({
    where: { email: 'manager@mysports.com' },
    update: {
      password,
      role: 'CONTENT_MANAGER',
      name: 'Контент Менеджер'
    },
    create: {
      email: 'manager@mysports.com',
      name: 'Контент Менеджер',
      password,
      role: 'CONTENT_MANAGER'
    }
  });
  console.log('✅ Created/Updated CONTENT_MANAGER: manager@mysports.com / password123');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
