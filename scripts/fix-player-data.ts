import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { faker } from '@faker-js/faker';

function r(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const CLUB_POOL = [
  "Manchester City", "Arsenal", "Liverpool", "Chelsea", "Tottenham",
  "Real Madrid", "Barcelona", "Atlético Madrid", "Sevilla", "Valencia",
  "Bayern Munich", "Borussia Dortmund", "RB Leipzig", "Leverkusen",
  "PSG", "Marseille", "Lyon", "Monaco",
  "Juventus", "Inter Milan", "AC Milan", "Napoli", "Roma",
  "Ajax", "PSV", "Porto", "Benfica", "Sporting CP",
  "Динамо Київ", "Шахтар Донецьк",
];

const generateTransfers = (teamName: string) => {
  const count = r(2, 5);
  const transfers = [];
  let currentTeam = teamName;
  
  // Start from the most recent year and go backwards
  let currentYear = r(2021, 2024);
  
  for (let i = 0; i < count; i++) {
    const fromPool = CLUB_POOL.filter(c => c !== currentTeam);
    const from = i === count - 1 ? faker.helpers.arrayElement(['Академія', 'Вільний агент', 'Молодіжна ліга']) : faker.helpers.arrayElement(fromPool);
    const feeRoll = r(1, 10);
    let fee: string;
    if (feeRoll <= 2) fee = 'Вільний агент';
    else if (feeRoll <= 4) fee = 'Оренда';
    else {
      const amount = r(1, 80);
      fee = amount < 1 ? `€${r(100, 900)}K` : `€${amount}M`;
    }
    
    const month = faker.helpers.arrayElement(['01','07','08']);
    const day = faker.helpers.arrayElement(['01','15','31']);
    
    transfers.push({
      season: `${currentYear}/${String(currentYear + 1).slice(2)}`,
      date: `${day}.${month}.${currentYear}`,
      from,
      to: currentTeam,
      fee,
      type: fee === 'Оренда' ? 'loan' : fee === 'Вільний агент' ? 'free' : 'transfer',
    });
    
    currentTeam = from;
    currentYear -= r(1, 4); // Go back 1-4 years for the previous transfer
  }
  
  // Since we built it from newest to oldest, reverse it to get chronological, but the UI might expect newest first.
  // We sort descending by season.
  return transfers.sort((a, b) => b.season.localeCompare(a.season));
};

async function main() {
  console.log("Fetching players...");
  
  // We process in batches to avoid overwhelming the DB
  let skip = 0;
  const take = 1000;
  let updatedCount = 0;

  while (true) {
    const players = await prisma.player.findMany({
      skip,
      take,
      include: { team: true }
    });

    if (players.length === 0) break;

    for (const player of players) {
      if (!player.team) continue;
      
      const ext = player.extendedData as any;
      
      // Update bio to match current name and team
      const newBio = `${player.name} — професійний спортсмен, що виступає за ${player.team.name}.`;
      
      // Regenerate transfers
      const newTransfers = generateTransfers(player.team.name);
      
      ext.transfers = newTransfers;
      
      await prisma.player.update({
        where: { id: player.id },
        data: {
          bio: newBio,
          extendedData: ext
        }
      });
      updatedCount++;
    }
    console.log(`Processed ${updatedCount} players...`);
    skip += take;
  }
  
  console.log(`Finished updating ${updatedCount} players.`);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());

