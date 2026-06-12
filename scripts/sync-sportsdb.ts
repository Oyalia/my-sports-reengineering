import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { PlayerPosition, SportType } from '@prisma/client';

// Налаштування для безкоштовного API TheSportsDB (максимум 30 запитів на хвилину)
const DELAY_MS = 2200; // 2.2 секунди між запитами (приблизно 27 запитів на хвилину)
const API_BASE = "https://www.thesportsdb.com/api/v1/json/3";

// ID ліг у TheSportsDB:
const TARGET_LEAGUES = [
  { id: 4328, dbName: "Premier League" },
  { id: 4335, dbName: "La Liga" },
  { id: 4332, dbName: "Serie A" },
  { id: 4331, dbName: "Bundesliga" },
  { id: 4334, dbName: "Ligue 1" },
  { id: 4387, dbName: "NBA" },
  { id: 4380, dbName: "NHL" },
]; 

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithDelay(url: string) {
  console.log(`[GET] ${url}`);
  await sleep(DELAY_MS);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error(`Помилка запиту до ${url}:`, error);
    return null;
  }
}

function mapPosition(strPos: string): PlayerPosition {
  if (!strPos) return PlayerPosition.UNKNOWN;
  const p = strPos.toLowerCase();
  if (p.includes('goalkeeper')) return PlayerPosition.GOALKEEPER;
  if (p.includes('defender') || p.includes('back')) return PlayerPosition.DEFENDER;
  if (p.includes('midfielder') || p.includes('wing')) return PlayerPosition.MIDFIELDER;
  if (p.includes('forward') || p.includes('striker') || p.includes('attacker')) return PlayerPosition.FORWARD;
  return PlayerPosition.UNKNOWN;
}

async function syncLeague(leagueDef: { id: number; dbName: string }) {
  const { id: leagueId, dbName } = leagueDef;
  console.log(`\n=== Початок синхронізації ліги: ${dbName} (ID: ${leagueId}) ===`);
  
  // 1. Отримуємо всі команди ліги
  const teamsData = await fetchWithDelay(`${API_BASE}/lookup_all_teams.php?id=${leagueId}`);
  if (!teamsData || !teamsData.teams) {
    console.log(`Не знайдено команд для ліги ${dbName} у TheSportsDB.`);
    return;
  }

  const teams = teamsData.teams;
  console.log(`Знайдено ${teams.length} команд.`);

  // Знаходимо/створюємо лігу в нашій БД
  let dbLeague = await prisma.league.findFirst({
    where: { name: { contains: dbName } }
  });

  if (!dbLeague) {
    console.log(`❌ Ліга "${dbName}" не знайдена в БД. Створюємо нову!`);
    
    // Визначаємо тип спорту за назвою
    let sType: import("@prisma/client").SportType = SportType.FOOTBALL;
    if (dbName === "NBA") sType = SportType.BASKETBALL;
    if (dbName === "NHL") sType = SportType.HOCKEY;

    dbLeague = await prisma.league.create({
      data: {
        name: dbName,
        slug: dbName.toLowerCase().replace(/ /g, '-'),
        country: "International",
        sportType: sType,
        isPinned: true
      }
    });
  }

  for (const team of teams) {
    const teamName = team.strTeam;
    const teamBadge = team.strTeamBadge; // Прозоре лого!
    const sportsdbTeamId = team.idTeam;

    // Шукаємо команду в нашій БД
    let dbTeam = await prisma.team.findFirst({
      where: { name: { contains: teamName } }
    });

    if (dbTeam) {
      console.log(`🔄 Оновлюємо логотип для команди: ${teamName}`);
      dbTeam = await prisma.team.update({
        where: { id: dbTeam.id },
        data: { logo: teamBadge }
      });
    } else {
      console.log(`➕ Створюємо нову команду: ${teamName}`);
      dbTeam = await prisma.team.create({
        data: {
          name: teamName,
          slug: teamName.toLowerCase().replace(/ /g, '-'),
          logo: teamBadge,
          country: team.strCountry,
          description: team.strDescriptionEN,
          leagues: { connect: { id: dbLeague.id } }
        }
      });
    }

    // 2. Отримуємо гравців команди
    const playersData = await fetchWithDelay(`${API_BASE}/lookup_all_players.php?id=${sportsdbTeamId}`);
    if (!playersData || !playersData.player) {
      console.log(`Гравців для ${teamName} не знайдено.`);
      continue;
    }

    const players = playersData.player;
    console.log(`👤 Синхронізуємо ${players.length} гравців для ${teamName}...`);

    for (const p of players) {
      const playerName = p.strPlayer;
      // Віддаємо перевагу Cutout (вирізане фото без фону), якщо немає - Thumb (портрет)
      const playerImage = p.strCutout || p.strThumb; 
      const position = mapPosition(p.strPosition);

      // Шукаємо гравця
      const existingPlayer = await prisma.player.findFirst({
        where: { 
          name: { contains: playerName },
          teamId: dbTeam.id 
        }
      });

      if (existingPlayer) {
        if (playerImage) {
          await prisma.player.update({
            where: { id: existingPlayer.id },
            data: { 
              image: playerImage,
              position: position,
              nationality: p.strNationality
            }
          });
        }
      } else {
        // Створюємо нового гравця
        await prisma.player.create({
          data: {
            name: playerName,
            slug: `${playerName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Math.floor(Math.random() * 1000)}`,
            image: playerImage,
            position: position,
            nationality: p.strNationality,
            teamId: dbTeam.id,
            marketValue: Math.floor(Math.random() * 80000) + 10000 // Фейкова вартість для Dream Team
          }
        });
      }
    }
  }

  console.log(`=== Синхронізація ліги ${leagueId} завершена! ===`);
}

async function main() {
  console.log("🚀 Запуск скрипта синхронізації TheSportsDB...");
  console.log(`⚠️ Працюємо в режимі Rate-Limit: 1 запит кожні ${DELAY_MS}мс (приблизно 27/хв)`);
  
  for (const league of TARGET_LEAGUES) {
    await syncLeague(league);
  }

  console.log("✅ Вся синхронізація успішно завершена!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
