import { PrismaClient, SportType, PlayerPosition } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL ? new PrismaPg(new (require('pg').Pool)({ connectionString: process.env.DATABASE_URL })) as any : undefined,
});

const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateMarketValueHistory = (currentValue: number, age: number) => {
  const years = Math.min(10, age - 17);
  if (years <= 0) return [{ date: "2024-01-01", value: currentValue }];
  
  const history = [];
  let val = currentValue * (r(20, 40) / 100);
  let currentYear = 2024 - years;
  
  for (let i = 0; i <= years; i++) {
    history.push({ date: `15.06.${currentYear}`, value: Math.round(val) });
    const factor = r(80, 150) / 100;
    val = val * factor;
    if (i === years - 1) val = currentValue;
    currentYear++;
  }
  return history;
};

const generateDetailedAttributes = (sport: SportType, position: PlayerPosition) => {
  if (sport === SportType.FOOTBALL) {
    if (position === PlayerPosition.GOALKEEPER) {
      return { DIV: { overall: r(75, 95) }, HAN: { overall: r(70, 92) }, KIC: { overall: r(65, 90) }, REF: { overall: r(75, 96) }, SPD: { overall: r(30, 65) }, POS: { overall: r(70, 94) } };
    }
    const isDef = position === PlayerPosition.DEFENDER;
    const isMid = position === PlayerPosition.MIDFIELDER;
    const isFwd = position === PlayerPosition.FORWARD;
    return {
      PAC: { overall: isDef ? r(60, 85) : r(75, 95), acceleration: r(70, 95), sprintSpeed: r(70, 95) },
      SHO: { overall: isFwd ? r(80, 95) : isMid ? r(65, 85) : r(30, 60), positioning: r(60, 95), finishing: r(50, 95), shotPower: r(60, 95), longShots: r(50, 90), volleys: r(40, 90), penalties: r(40, 90) },
      PAS: { overall: isMid ? r(80, 95) : r(60, 85), vision: r(60, 95), crossing: r(50, 90), fkAcc: r(40, 90), shortPass: r(60, 95), longPass: r(50, 95), curve: r(40, 90) },
      DRI: { overall: isFwd || isMid ? r(75, 95) : r(55, 75), agility: r(60, 95), balance: r(60, 95), reactions: r(70, 95), ballControl: r(60, 95), dribbling: r(60, 95), composure: r(60, 95) },
      DEF: { overall: isDef ? r(80, 95) : isMid ? r(60, 85) : r(30, 50), interceptions: r(30, 95), headingAcc: r(40, 95), defAwareness: r(30, 95), standTackle: r(30, 95), slideTackle: r(30, 95) },
      PHY: { overall: isDef ? r(80, 95) : r(60, 85), jumping: r(60, 95), stamina: r(60, 95), strength: r(50, 95), aggression: r(50, 95) }
    };
  }
  if (sport === SportType.BASKETBALL) {
    const isGuard = position === PlayerPosition.DEFENDER;
    return { SHT: { overall: isGuard ? r(80, 98) : r(60, 85) }, FIN: { overall: r(70, 95) }, PLY: { overall: isGuard ? r(80, 98) : r(50, 75) }, DEF: { overall: r(70, 95) }, REB: { overall: isGuard ? r(40, 60) : r(80, 98) }, ATH: { overall: r(75, 98) } };
  }
  if (sport === SportType.HOCKEY) {
    if (position === PlayerPosition.GOALKEEPER) return { REF: { overall: r(80, 95) }, GLO: { overall: r(80, 95) }, BLK: { overall: r(80, 95) }, POS: { overall: r(80, 95) } };
    return { SKA: { overall: r(75, 95) }, SHO: { overall: r(75, 95) }, PUC: { overall: r(75, 95) }, DEF: { overall: position === PlayerPosition.DEFENDER ? r(80, 95) : r(60, 75) }, PHY: { overall: r(75, 95) } };
  }
  if (sport === SportType.TENNIS) {
    return { SRV: { overall: r(80, 98) }, FOR: { overall: r(80, 98) }, BCK: { overall: r(80, 98) }, VOL: { overall: r(70, 90) }, MOV: { overall: r(80, 98) }, MEN: { overall: r(80, 98) } };
  }
  return { overall: r(70, 90) };
};

const REAL_LEAGUES = {
  FOOTBALL: ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1", "Eredivisie", "Primeira Liga", "MLS", "Brasileirao", "Liga Profesional", "Scottish Premiership", "Turkish Super Lig", "Belgian Pro League", "Swiss Super League", "Austrian Bundesliga", "Danish Superliga", "Swedish Allsvenskan", "Norwegian Eliteserien", "J1 League", "K League 1"],
  BASKETBALL: ["NBA", "EuroLeague", "Liga ACB", "LNB Pro A", "BBL", "Lega Basket Serie A", "BSL", "A1 Ethniki", "VTB United League", "NBL (Australia)", "CBA", "B.League", "KBL", "PBA", "NBB (Brazil)", "Liga Nacional", "BSN", "LNB (Dominican)", "NBL (New Zealand)", "BBL (UK)"],
  HOCKEY: ["NHL", "AHL", "KHL", "SHL", "Liiga", "NL", "DEL", "Extraliga (Czech)", "Extraliga (Slovak)", "ICE Hockey League", "MHL", "VHL", "HockeyAllsvenskan", "Mestis", "Ligue Magnus", "Metal Ligaen", "Elite Ice Hockey League", "Asia League", "Fjordkraft-ligaen", "Polska Hokej Liga"],
  TENNIS: ["ATP Masters 1000", "ATP 500", "ATP 250", "Grand Slam", "ATP Finals", "WTA 1000", "WTA 500", "WTA 250", "WTA Finals", "Davis Cup", "BJK Cup", "Laver Cup", "ATP Challenger", "ITF Men's", "ITF Women's", "United Cup", "Hopman Cup", "Olympics", "Next Gen ATP Finals", "Exhibition"]
};

// Top 20 La Liga teams for an authentic example
const LA_LIGA_TEAMS = ["Real Madrid", "Barcelona", "Atletico Madrid", "Girona", "Athletic Club", "Real Sociedad", "Real Betis", "Villarreal", "Valencia", "Alaves", "Osasuna", "Getafe", "Celta Vigo", "Sevilla", "Mallorca", "Las Palmas", "Rayo Vallecano", "Leganes", "Valladolid", "Espanyol"];

async function main() {
  console.log("🌱 Starting Massive Seeding using createMany...");

  await prisma.playerStats.deleteMany();
  await prisma.player.deleteMany();
  await prisma.standing.deleteMany();
  await prisma.team.deleteMany();
  await prisma.season.deleteMany();
  await prisma.league.deleteMany();
  await prisma.sportEntity.deleteMany();

  const sports = [
    { name: "Футбол", type: SportType.FOOTBALL, slug: "football", icon: "⚽" },
    { name: "Баскетбол", type: SportType.BASKETBALL, slug: "basketball", icon: "🏀" },
    { name: "Теніс", type: SportType.TENNIS, slug: "tennis", icon: "🎾" },
    { name: "Хокей", type: SportType.HOCKEY, slug: "hockey", icon: "🏒" }
  ];

  const sportEntities: Record<string, string> = {};
  for (const s of sports) {
    const e = await prisma.sportEntity.create({ data: s });
    sportEntities[s.type] = e.id;
  }

  // We'll batch player creations to avoid overwhelming the DB memory
  const PLAYER_BATCH_SIZE = 5000;
  let playerBatch: any[] = [];
  let statsBatch: any[] = [];

  const flushPlayers = async () => {
    if (playerBatch.length > 0) {
      console.log(`Inserting ${playerBatch.length} players...`);
      await prisma.player.createMany({ data: playerBatch, skipDuplicates: true });
      playerBatch = [];
    }
    if (statsBatch.length > 0) {
      console.log(`Inserting ${statsBatch.length} player stats...`);
      await prisma.playerStats.createMany({ data: statsBatch, skipDuplicates: true });
      statsBatch = [];
    }
  };

  for (const sport of Object.keys(REAL_LEAGUES) as Array<keyof typeof REAL_LEAGUES>) {
    const sportType = SportType[sport];
    console.log(`🏆 Generating 20 Leagues for ${sport}...`);

    for (let l = 0; l < 20; l++) {
      const leagueName = REAL_LEAGUES[sport][l];
      const league = await prisma.league.create({
        data: {
          id: faker.string.uuid(),
          name: leagueName,
          shortName: leagueName.substring(0, 3).toUpperCase(),
          country: "International",
          logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(leagueName)}&background=random`,
          sportType: sportType,
          sportId: sportEntities[sportType],
          isPinned: l < 5
        }
      });

      const season = await prisma.season.create({
        data: { name: "2024/25", startDate: new Date("2024-08-01"), endDate: new Date("2025-05-30"), isCurrent: true, leagueId: league.id }
      });

      // 20 Teams per league
      for (let t = 0; t < 20; t++) {
        let teamName = faker.location.city() + (sport === 'FOOTBALL' ? ' FC' : sport === 'BASKETBALL' ? ' Hoops' : ' HC');
        if (sport === 'FOOTBALL' && leagueName === 'La Liga') {
          teamName = LA_LIGA_TEAMS[t];
        }

        const team = await prisma.team.create({
          data: {
            id: faker.string.uuid(),
            name: teamName,
            shortName: teamName.substring(0, 3).toUpperCase(),
            slug: faker.helpers.slugify(`${teamName}-${leagueName}-${sport}`).toLowerCase(),
            logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(teamName)}&background=random`,
            country: "International",
            city: teamName.split(' ')[0],
            leagues: { connect: { id: league.id } }
          }
        });

        await prisma.standing.create({
          data: {
            position: t + 1, teamId: team.id, seasonId: season.id,
            played: 38, won: r(10, 30), drawn: r(5, 15), lost: r(5, 15),
            goalsFor: r(30, 80), goalsAgainst: r(20, 60), points: r(40, 90)
          }
        });

        // 30 players per team
        for (let p = 0; p < 30; p++) {
          const playerId = faker.string.uuid();
          const fullName = faker.person.fullName();
          
          let position = PlayerPosition.UNKNOWN;
          if (sport === 'FOOTBALL') {
            if (p < 3) position = PlayerPosition.GOALKEEPER;
            else if (p < 10) position = PlayerPosition.DEFENDER;
            else if (p < 20) position = PlayerPosition.MIDFIELDER;
            else position = PlayerPosition.FORWARD;
          } else if (sport === 'BASKETBALL') {
            position = p < 15 ? PlayerPosition.FORWARD : PlayerPosition.DEFENDER; // simplified
          } else if (sport === 'HOCKEY') {
            if (p < 3) position = PlayerPosition.GOALKEEPER;
            else if (p < 12) position = PlayerPosition.DEFENDER;
            else position = PlayerPosition.FORWARD;
          } else if (sport === 'TENNIS') {
            position = PlayerPosition.UNKNOWN; // Individual
          }

          const rating = r(60, 95);
          const age = r(18, 38);
          const currentValue = r(500, 150000); // 500k to 150M

          playerBatch.push({
            id: playerId,
            name: fullName,
            slug: faker.helpers.slugify(`${fullName}-${team.id}-${p}`).toLowerCase(),
            position: position,
            nationality: "International",
            shirtNumber: r(1, 99),
            height: r(170, 215),
            weight: r(65, 110),
            marketValue: currentValue,
            image: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`,
            bio: `${fullName} is a professional athlete playing for ${teamName}.`,
            teamId: team.id,
            extendedData: {
              overallRating: rating,
              detailedAttributes: generateDetailedAttributes(sportType, position),
              marketValueHistory: generateMarketValueHistory(currentValue, age)
            }
          });

          statsBatch.push({
            id: faker.string.uuid(),
            seasonName: "2024/25",
            playerId: playerId,
            appearances: r(0, 38),
            minutesPlayed: r(0, 3420),
            goals: r(0, 30),
            assists: r(0, 15)
          });

          if (playerBatch.length >= PLAYER_BATCH_SIZE) {
            await flushPlayers();
          }
        }
      }
    }
  }

  // Final flush
  await flushPlayers();
  console.log("✅ Massive Seeding completed successfully! (48,000+ players)");
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
