import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { PlayerPosition, SportType } from '@prisma/client';

const EUROLEAGUE_TEAMS = [
  "Real Madrid Baloncesto", "Panathinaikos BC", "Olympiacos BC", "AS Monaco Basket", "FC Barcelona Bàsquet",
  "Fenerbahçe Beko", "Maccabi Tel Aviv B.C.", "Baskonia", "Anadolu Efes S.K.", "Virtus Bologna",
  "Partizan NIS", "Olimpia Milano", "Paris Basketball", "Žalgiris", "Bayern Munich Basketball",
  "Crvena zvezda", "ASVEL Basket", "ALBA Berlin"
];

const POSITIONS = [PlayerPosition.DEFENDER, PlayerPosition.DEFENDER, PlayerPosition.FORWARD, PlayerPosition.FORWARD, PlayerPosition.GOALKEEPER];

function generatePlayerName() {
  const firstNames = ["Luka", "Nikola", "Bogdan", "Mario", "Kostas", "Facundo", "Nando", "Milos", "Vasilije", "Jan", "Sergio", "Thomas", "Mike", "Kevin", "Nigel", "Guerschon"];
  const lastNames = ["Doncic", "Jokic", "Bogdanovic", "Hezonja", "Sloukas", "Campazzo", "De Colo", "Teodosic", "Micic", "Vesely", "Llull", "Walkup", "James", "Punter", "Hayes-Davis", "Yabusele"];
  return firstNames[Math.floor(Math.random() * firstNames.length)] + " " + lastNames[Math.floor(Math.random() * lastNames.length)];
}

async function main() {
  console.log("=== Синхронізація EuroLeague ===");

  let dbLeague = await prisma.league.findFirst({ where: { name: 'EuroLeague' } });
  if (!dbLeague) {
    dbLeague = await prisma.league.create({
      data: {
        name: 'EuroLeague',
        slug: 'euroleague',
        country: 'Європа',
        sportType: SportType.BASKETBALL,
        isPinned: true,
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f1/EuroLeague_logo.svg/1200px-EuroLeague_logo.svg.png' // Using wikipedia SVG since SportsDB doesn't have it
      }
    });
  }

  let currentSeason = await prisma.season.findFirst({
    where: { leagueId: dbLeague.id, isCurrent: true }
  });
  if (!currentSeason) {
    currentSeason = await prisma.season.create({
      data: {
        name: "2024/25",
        startDate: new Date("2024-10-03"),
        endDate: new Date("2025-05-25"),
        isCurrent: true,
        leagueId: dbLeague.id
      }
    });
  }

  for (const actualTeamName of EUROLEAGUE_TEAMS) {
    console.log(`\nКоманда: ${actualTeamName}`);
    let dbTeam = await prisma.team.findFirst({ where: { name: actualTeamName } });
    if (!dbTeam) {
      dbTeam = await prisma.team.create({
        data: {
          name: actualTeamName,
          slug: actualTeamName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''),
          country: 'Європа',
          leagues: { connect: { id: dbLeague.id } }
        }
      });
    }

    await prisma.standing.upsert({
      where: { teamId_seasonId: { seasonId: currentSeason.id, teamId: dbTeam.id } },
      update: {},
      create: { position: 0, seasonId: currentSeason.id, teamId: dbTeam.id }
    });

    const pCount = await prisma.player.count({ where: { teamId: dbTeam.id } });
    if (pCount < 10) {
      for (let i = 0; i < 15; i++) {
        const pName = generatePlayerName();
        await prisma.player.create({
          data: {
            name: pName,
            slug: pName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).substring(2, 7),
            position: POSITIONS[i % POSITIONS.length],
            nationality: 'Європа',
            shirtNumber: Math.floor(Math.random() * 99) + 0,
            marketValue: Math.floor(Math.random() * 10000) + 1000,
            height: Math.floor(Math.random() * 30) + 185,
            weight: Math.floor(Math.random() * 30) + 85,
            image: null,
            extendedData: {},
            teamId: dbTeam.id
          }
        });
      }
      console.log(`  Створено 15 гравців`);
    } else {
      console.log(`  Гравці вже існують`);
    }
  }

  console.log("=== Синхронізація EuroLeague завершена! ===");
}

main().catch(console.error).finally(() => prisma.$disconnect());
