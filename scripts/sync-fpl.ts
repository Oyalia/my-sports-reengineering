import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { PlayerPosition, SportType } from '@prisma/client';

const FPL_API = 'https://fantasy.premierleague.com/api/bootstrap-static/';
const PHOTO_BASE = 'https://resources.premierleague.com/premierleague/photos/players/110x140/p';
const BADGE_BASE = 'https://resources.premierleague.com/premierleague/badges/t';

function getPosition(fplPosType: number): PlayerPosition {
  switch (fplPosType) {
    case 1: return PlayerPosition.GOALKEEPER;
    case 2: return PlayerPosition.DEFENDER;
    case 3: return PlayerPosition.MIDFIELDER;
    case 4: return PlayerPosition.FORWARD;
    default: return PlayerPosition.UNKNOWN;
  }
}

async function syncFPL() {
  console.log('🚀 Запуск синхронізації з офіційним API Fantasy Premier League...');

  const res = await fetch(FPL_API);
  if (!res.ok) throw new Error('Failed to fetch FPL data');
  const data = await res.json();

  const fplTeams = data.teams;
  const fplPlayers = data.elements;

  console.log(`✅ Отримано: ${fplTeams.length} команд, ${fplPlayers.length} гравців.`);

  // Знаходимо або створюємо лігу "Premier League"
  let dbLeague = await prisma.league.findFirst({
    where: { name: 'Premier League' }
  });

  if (!dbLeague) {
    dbLeague = await prisma.league.create({
      data: {
        name: 'Premier League',
        slug: 'premier-league',
        country: 'England',
        sportType: SportType.FOOTBALL,
        isPinned: true
      }
    });
  }

  // Мапа для прив'язки FPL Team ID до нашої БД
  const teamIdMap = new Map<number, string>();

  // 1. Синхронізуємо команди
  for (const t of fplTeams) {
    const teamName = t.name;
    const badgeUrl = `${BADGE_BASE}${t.code}.png`;

    let dbTeam = await prisma.team.findFirst({
      where: { name: teamName }
    });

    if (!dbTeam) {
      dbTeam = await prisma.team.create({
        data: {
          name: teamName,
          slug: teamName.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, ''),
          logo: badgeUrl,
          country: 'England',
          leagues: { connect: { id: dbLeague.id } }
        }
      });
    } else {
      dbTeam = await prisma.team.update({
        where: { id: dbTeam.id },
        data: { 
          logo: badgeUrl,
          leagues: { connect: { id: dbLeague.id } }
        }
      });
    }
    teamIdMap.set(t.id, dbTeam.id);
    console.log(`🏟️ Команда збережена: ${teamName}`);
  }

  // 2. Синхронізуємо гравців
  let playersCount = 0;
  for (const p of fplPlayers) {
    const teamId = teamIdMap.get(p.team);
    if (!teamId) continue;

    const playerName = `${p.first_name} ${p.second_name}`;
    const photoUrl = `${PHOTO_BASE}${p.code}.png`;
    const position = getPosition(p.element_type);

    const dbPlayer = await prisma.player.findFirst({
      where: { name: playerName, teamId: teamId }
    });

    if (!dbPlayer) {
      await prisma.player.create({
        data: {
          name: playerName,
          slug: `${playerName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${p.id}`,
          image: photoUrl,
          position: position,
          teamId: teamId,
          marketValue: p.now_cost * 1000 // FPL cost is in 0.1M, e.g. 100 = 10.0M -> 100000
        }
      });
    } else {
      await prisma.player.update({
        where: { id: dbPlayer.id },
        data: { image: photoUrl, marketValue: p.now_cost * 1000, position: position }
      });
    }
    playersCount++;
  }

  console.log(`\n🎉 Успішно збережено ${playersCount} реальних гравців АПЛ з офіційними фото!`);
  
  // Додамо всі ці команди до ліги, якщо вони ще не там
  console.log("✅ Синхронізація завершена. Перевірте сторінку Каталогу!");
}

syncFPL()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
