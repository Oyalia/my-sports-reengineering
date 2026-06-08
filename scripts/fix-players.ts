import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { faker } from '@faker-js/faker';

async function main() {
  console.log("Fetching players with micah/avataaars/placeholder images...");
  const players = await prisma.player.findMany({
    where: { 
      OR: [
        { image: { contains: 'micah' } },
        { image: { contains: 'avataaars' } },
        { image: { contains: 'Profile_avatar_placeholder' } }
      ]
    }
  });

  console.log(`Found ${players.length} players to fix.`);

  const maleTops = [
    'shortHair', 'dreads01', 'dreads02', 'frizzle', 'shaggy', 'shaggyMullet',
    'shortCurly', 'shortFlat', 'shortRound', 'shortWaved', 'theCaesar', 'theCaesarAndSidePart'
  ].join(',');

  const clothing = [
    'blazerAndShirt', 'blazerAndSweater', 'collarAndSweater', 'graphicShirt',
    'hoodie', 'shirtCrewNeck', 'shirtScoopNeck', 'shirtVNeck'
  ].join(',');

  const facialHair = 'blank,beardMedium,beardLight,moustacheMagnum';

  let count = 0;
  for (const player of players) {
    // Generate a new male name to avoid "Clara", "Jane", etc.
    const newName = faker.person.fullName({ sex: 'male' });
    
    // Generate a restricted male avataaar URL with a dark background
    const avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(newName)}&backgroundColor=0d1117,111827&top=${maleTops}&clothing=${clothing}&facialHair=${facialHair}&facialHairProbability=30&skinColor=614335,ae5d29,d08b5b,edb98a,f8d25c,fd9841,ffdbb4`;

    await prisma.player.update({
      where: { id: player.id },
      data: { 
        name: newName,
        image: avatarUrl 
      }
    });

    count++;
    if (count % 500 === 0) console.log(`Fixed ${count} players...`);
  }

  console.log("All players fixed.");
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());

