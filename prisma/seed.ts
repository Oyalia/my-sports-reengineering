import { PrismaClient, SportType, PlayerPosition, MatchStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? (new PrismaPg(new (require("pg").Pool)({ connectionString: process.env.DATABASE_URL })) as any)
    : undefined,
});

const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// ─── Market Value History ──────────────────────────────────────────────────────
const generateMarketValueHistory = (currentValue: number, age: number) => {
  const years = Math.min(10, age - 17);
  if (years <= 0) return [{ date: `15.06.${2024}`, value: currentValue }];
  const history = [];
  let val = currentValue * (r(20, 40) / 100);
  let yr = 2024 - years;
  for (let i = 0; i <= years; i++) {
    history.push({ date: `15.06.${yr}`, value: Math.round(val) });
    if (i === years - 1) val = currentValue;
    else val *= r(80, 150) / 100;
    yr++;
  }
  return history;
};

// ─── Sport-specific attributes ─────────────────────────────────────────────────
const generateDetailedAttributes = (sport: SportType, position: PlayerPosition) => {
  if (sport === SportType.FOOTBALL) {
    if (position === PlayerPosition.GOALKEEPER) {
      return {
        DIV: { overall: r(75, 95), diving: r(75, 96), reflexes: r(74, 97), positioning: r(70, 95) },
        HAN: { overall: r(70, 92), handling: r(70, 94), oneOnOnes: r(68, 90) },
        KIC: { overall: r(65, 90), goalKicks: r(60, 92), shortDist: r(65, 90) },
        REF: { overall: r(75, 96), reflexes: r(76, 97), aerialReach: r(70, 93) },
        SPD: { overall: r(30, 65), acceleration: r(30, 65), sprintSpeed: r(28, 60) },
        POS: { overall: r(70, 94), positioningSkill: r(72, 95), communication: r(68, 92) },
      };
    }
    const isDef = position === PlayerPosition.DEFENDER;
    const isMid = position === PlayerPosition.MIDFIELDER;
    const isFwd = position === PlayerPosition.FORWARD;
    return {
      PAC: { overall: isDef ? r(60, 85) : r(75, 95), acceleration: r(70, 95), sprintSpeed: r(70, 95) },
      SHO: {
        overall: isFwd ? r(80, 95) : isMid ? r(65, 85) : r(30, 60),
        positioning: r(60, 95), finishing: r(50, 95), shotPower: r(60, 95),
        longShots: r(50, 90), volleys: r(40, 90), penalties: r(40, 90),
      },
      PAS: {
        overall: isMid ? r(80, 95) : r(60, 85),
        vision: r(60, 95), crossing: r(50, 90), fkAcc: r(40, 90),
        shortPass: r(60, 95), longPass: r(50, 95), curve: r(40, 90),
      },
      DRI: {
        overall: isFwd || isMid ? r(75, 95) : r(55, 75),
        agility: r(60, 95), balance: r(60, 95), reactions: r(70, 95),
        ballControl: r(60, 95), dribbling: r(60, 95), composure: r(60, 95),
      },
      DEF: {
        overall: isDef ? r(80, 95) : isMid ? r(60, 85) : r(30, 50),
        interceptions: r(30, 95), headingAcc: r(40, 95),
        defAwareness: r(30, 95), standTackle: r(30, 95), slideTackle: r(30, 95),
      },
      PHY: {
        overall: isDef ? r(80, 95) : r(60, 85),
        jumping: r(60, 95), stamina: r(60, 95), strength: r(50, 95), aggression: r(50, 95),
      },
    };
  }
  if (sport === SportType.BASKETBALL) {
    const isGuard = position === PlayerPosition.DEFENDER;
    return {
      SHT: { overall: isGuard ? r(80, 98) : r(60, 85), threePt: r(60, 98), midRange: r(65, 95), freeThrow: r(70, 98) },
      FIN: { overall: r(70, 95), layups: r(70, 97), dunks: r(40, 98), postMoves: r(50, 90) },
      PLY: { overall: isGuard ? r(80, 98) : r(50, 75), ballHandle: r(60, 98), passing: r(60, 98), vision: r(60, 97) },
      DEF: { overall: r(70, 95), perimeter: r(65, 97), interior: r(60, 95), helpDef: r(60, 97) },
      REB: { overall: isGuard ? r(40, 60) : r(80, 98), offReb: r(40, 95), defReb: r(50, 98) },
      ATH: { overall: r(75, 98), speed: r(75, 99), vertical: r(70, 98), stamina: r(70, 98) },
    };
  }
  if (sport === SportType.HOCKEY) {
    if (position === PlayerPosition.GOALKEEPER) {
      return {
        REF: { overall: r(80, 95), gloveHand: r(80, 96), blocker: r(78, 95) },
        GLO: { overall: r(80, 95), gloveSave: r(80, 97), pokeSave: r(75, 93) },
        BLK: { overall: r(80, 95), positioning: r(80, 96), readingGame: r(78, 94) },
        POS: { overall: r(80, 95), crease: r(80, 96), rebound: r(75, 93) },
      };
    }
    const isDef = position === PlayerPosition.DEFENDER;
    return {
      SKA: { overall: r(75, 95), speed: r(75, 97), agility: r(70, 95), edgework: r(72, 94) },
      SHO: { overall: isFwd ? r(80, 95) : r(60, 80), wristShot: r(70, 97), slapShot: r(65, 95), accuracy: r(68, 95) },
      PUC: { overall: r(75, 95), stickHandling: r(72, 97), passingAcc: r(70, 97), puckControl: r(70, 96) },
      DEF: { overall: isDef ? r(80, 95) : r(55, 75), positioning: r(70, 96), checking: r(68, 95), gapControl: r(70, 94) },
      PHY: { overall: r(75, 95), strength: r(70, 96), toughness: r(72, 95), stamina: r(70, 97) },
    };
    function isFwd() { return position === PlayerPosition.FORWARD; }
  }
  if (sport === SportType.TENNIS) {
    return {
      SRV: { overall: r(80, 98), firstServe: r(80, 99), secondServe: r(75, 95), aces: r(70, 98) },
      FOR: { overall: r(80, 98), topspin: r(78, 99), flat: r(75, 97), slice: r(72, 95) },
      BCK: { overall: r(80, 98), backhand: r(78, 99), twoHanded: r(75, 98), slice: r(72, 95) },
      VOL: { overall: r(70, 90), netPlay: r(68, 92), overhead: r(65, 90) },
      MOV: { overall: r(80, 98), courtSpeed: r(80, 99), footwork: r(78, 98), recovery: r(76, 96) },
      MEN: { overall: r(80, 98), composure: r(78, 99), clutch: r(75, 98), endurance: r(80, 98) },
    };
  }
  return { overall: r(70, 90) };
};

// ─── Real League Names ──────────────────────────────────────────────────────────
const REAL_LEAGUES = {
  FOOTBALL: [
    "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1",
    "Eredivisie", "Primeira Liga", "MLS", "Brasileirao", "Liga Profesional",
    "Scottish Premiership", "Turkish Super Lig", "Belgian Pro League", "Swiss Super League", "Austrian Bundesliga",
    "Danish Superliga", "Swedish Allsvenskan", "Norwegian Eliteserien", "J1 League", "K League 1",
  ],
  BASKETBALL: [
    "NBA", "EuroLeague", "Liga ACB", "LNB Pro A", "BBL",
    "Lega Basket Serie A", "BSL", "A1 Ethniki", "VTB United League", "NBL Australia",
    "CBA", "B.League", "KBL", "PBA", "NBB Brazil",
    "Liga Nacional", "BSN", "LNB Dominican", "NBL New Zealand", "BBL UK",
  ],
  HOCKEY: [
    "NHL", "AHL", "KHL", "SHL", "Liiga",
    "NL", "DEL", "Extraliga Czech", "Extraliga Slovak", "ICE Hockey League",
    "MHL", "VHL", "HockeyAllsvenskan", "Mestis", "Ligue Magnus",
    "Metal Ligaen", "Elite Ice Hockey League", "Asia League", "Fjordkraft-ligaen", "Polska Hokej Liga",
  ],
  TENNIS: [
    "ATP Masters 1000", "ATP 500", "ATP 250", "Grand Slam", "ATP Finals",
    "WTA 1000", "WTA 500", "WTA 250", "WTA Finals", "Davis Cup",
    "BJK Cup", "Laver Cup", "ATP Challenger", "ITF Mens", "ITF Womens",
    "United Cup", "Hopman Cup", "Olympics", "Next Gen ATP Finals", "Exhibition",
  ],
};

// Real team names for select leagues
const REAL_TEAMS: Record<string, string[]> = {
  "La Liga": ["Real Madrid", "Barcelona", "Atletico Madrid", "Girona", "Athletic Club", "Real Sociedad", "Real Betis", "Villarreal", "Valencia", "Alaves", "Osasuna", "Getafe", "Celta Vigo", "Sevilla", "Mallorca", "Las Palmas", "Rayo Vallecano", "Leganes", "Valladolid", "Espanyol"],
  "Premier League": ["Manchester City", "Arsenal", "Liverpool", "Aston Villa", "Tottenham", "Chelsea", "Newcastle", "Manchester United", "West Ham", "Brighton", "Wolves", "Fulham", "Bournemouth", "Crystal Palace", "Brentford", "Everton", "Nottm Forest", "Luton", "Burnley", "Sheffield United"],
  "Serie A": ["Inter Milan", "Juventus", "AC Milan", "Atalanta", "Fiorentina", "Bologna", "Roma", "Lazio", "Torino", "Napoli", "Monza", "Lecce", "Genoa", "Cagliari", "Udinese", "Frosinone", "Empoli", "Hellas Verona", "Sassuolo", "Salernitana"],
  "Bundesliga": ["Bayer Leverkusen", "Bayern Munich", "Stuttgart", "Borussia Dortmund", "RB Leipzig", "Hoffenheim", "Eintracht Frankfurt", "FC Heidenheim", "Freiburg", "Werder Bremen", "Augsburg", "Borussia Monchengladbach", "Union Berlin", "Bochum", "Wolfsburg", "Mainz", "Cologne", "Darmstadt"],
  "NBA": ["Boston Celtics", "Oklahoma City Thunder", "Milwaukee Bucks", "Denver Nuggets", "Minnesota Timberwolves", "Cleveland Cavaliers", "New York Knicks", "LA Clippers", "Phoenix Suns", "Golden State Warriors", "LA Lakers", "Philadelphia 76ers", "Miami Heat", "Dallas Mavericks", "Sacramento Kings", "Indiana Pacers", "New Orleans Pelicans", "Orlando Magic", "Atlanta Hawks", "Chicago Bulls", "Brooklyn Nets", "Toronto Raptors", "Portland Trail Blazers", "San Antonio Spurs", "Detroit Pistons", "Washington Wizards", "Charlotte Hornets", "Utah Jazz", "Memphis Grizzlies", "Houston Rockets"],
  "NHL": ["Vegas Golden Knights", "Edmonton Oilers", "Florida Panthers", "Colorado Avalanche", "Boston Bruins", "Carolina Hurricanes", "Toronto Maple Leafs", "New York Rangers", "Vancouver Canucks", "Dallas Stars", "Tampa Bay Lightning", "Pittsburgh Penguins", "Nashville Predators", "Winnipeg Jets", "St. Louis Blues", "Minnesota Wild", "New Jersey Devils", "Seattle Kraken", "Detroit Red Wings", "Ottawa Senators", "Philadelphia Flyers", "Calgary Flames", "New York Islanders", "Los Angeles Kings", "Anaheim Ducks", "San Jose Sharks", "Columbus Blue Jackets", "Buffalo Sabres", "Arizona Coyotes", "Montreal Canadiens"],
  "KHL": ["CSKA Moscow", "SKA Saint Petersburg", "Ak Bars Kazan", "Avangard Omsk", "Metallurg Magnitogorsk", "Lokomotiv Yaroslavl", "Dynamo Moscow", "Traktor Chelyabinsk", "Salavat Yulaev Ufa", "Spartak Moscow", "Jokerit", "Torpedo Nizhny Novgorod", "Barys Nur-Sultan", "Neftekhimik", "CSKA Moscow 2", "HK Sochi", "Severstal", "Vityaz"],
};

// ─── Player position logic per sport ─────────────────────────────────────────
function assignPosition(sport: string, index: number, total: number): PlayerPosition {
  if (sport === "FOOTBALL") {
    const gkCount = Math.ceil(total * 0.1);   // ~10%
    const defCount = Math.ceil(total * 0.27);  // ~27%
    const midCount = Math.ceil(total * 0.37);  // ~37%
    if (index < gkCount) return PlayerPosition.GOALKEEPER;
    if (index < gkCount + defCount) return PlayerPosition.DEFENDER;
    if (index < gkCount + defCount + midCount) return PlayerPosition.MIDFIELDER;
    return PlayerPosition.FORWARD;
  }
  if (sport === "BASKETBALL") {
    // Centers, Forwards, Guards - only two positions available
    return index < Math.ceil(total * 0.5) ? PlayerPosition.FORWARD : PlayerPosition.DEFENDER;
  }
  if (sport === "HOCKEY") {
    const gkCount = Math.ceil(total * 0.1);   // ~10%
    const defCount = Math.ceil(total * 0.33);  // ~33%
    if (index < gkCount) return PlayerPosition.GOALKEEPER;
    if (index < gkCount + defCount) return PlayerPosition.DEFENDER;
    return PlayerPosition.FORWARD;
  }
  if (sport === "TENNIS") {
    return PlayerPosition.UNKNOWN; // Individuals
  }
  return PlayerPosition.UNKNOWN;
}

// ─── Team counts per sport ─────────────────────────────────────────────────────
function getTeamCount(sport: string, leagueName: string): number {
  if (REAL_TEAMS[leagueName]) return REAL_TEAMS[leagueName].length;
  if (sport === "FOOTBALL")   return r(16, 24);  // League sizes vary
  if (sport === "BASKETBALL") return r(12, 30);  // NBA=30, smaller leagues 12-16
  if (sport === "HOCKEY")     return r(12, 32);  // NHL=32, smaller 12-16
  if (sport === "TENNIS")     return r(8, 32);   // Draw sizes
  return r(12, 20);
}

// ─── Player counts per sport ───────────────────────────────────────────────────
function getPlayerCount(sport: string): number {
  if (sport === "FOOTBALL")   return r(22, 35);  // ~25 per squad
  if (sport === "BASKETBALL") return r(13, 17);  // NBA roster 15-17
  if (sport === "HOCKEY")     return r(20, 26);  // ~23 per roster
  if (sport === "TENNIS")     return r(1, 3);    // Individual players per "team" in tour context
  return r(15, 25);
}

// ─── Main Seeder ───────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Starting Massive Seeding...");

  await prisma.playerStats.deleteMany();
  await prisma.player.deleteMany();
  await prisma.standing.deleteMany();
  await prisma.team.deleteMany();
  await prisma.season.deleteMany();
  await prisma.league.deleteMany();
  await prisma.sportEntity.deleteMany();

  const sports = [
    { name: "Футбол",    type: SportType.FOOTBALL,   slug: "football",   icon: "⚽" },
    { name: "Баскетбол", type: SportType.BASKETBALL, slug: "basketball", icon: "🏀" },
    { name: "Теніс",     type: SportType.TENNIS,     slug: "tennis",     icon: "🎾" },
    { name: "Хокей",     type: SportType.HOCKEY,     slug: "hockey",     icon: "🏒" },
  ];

  const sportEntityIds: Record<string, string> = {};
  for (const s of sports) {
    const e = await prisma.sportEntity.create({ data: s });
    sportEntityIds[s.type] = e.id;
  }

  const BATCH_SIZE = 3000;
  let playerBatch: any[] = [];
  let statsBatch:  any[] = [];

  const flushBatches = async () => {
    if (playerBatch.length > 0) {
      console.log(`  → inserting ${playerBatch.length} players...`);
      await prisma.player.createMany({ data: playerBatch, skipDuplicates: true });
      playerBatch = [];
    }
    if (statsBatch.length > 0) {
      await prisma.playerStats.createMany({ data: statsBatch, skipDuplicates: true });
      statsBatch = [];
    }
  };

  for (const sport of Object.keys(REAL_LEAGUES) as Array<keyof typeof REAL_LEAGUES>) {
    const sportType = SportType[sport];
    const leagueNames = REAL_LEAGUES[sport];
    console.log(`\n🏆 ${sport} — ${leagueNames.length} leagues`);

    for (let li = 0; li < Math.min(5, leagueNames.length); li++) {
      const leagueName = leagueNames[li];
      let leagueTeams = [];
      const league = await prisma.league.create({
        data: {
          id: faker.string.uuid(),
          name: leagueName,
          shortName: leagueName.replace(/[^A-Z0-9]/gi, "").substring(0, 4).toUpperCase(),
          country: "International",
          logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(leagueName)}&backgroundColor=000000,111111&shape1Color=ee2e24`,
          sportType: sportType,
          sportId: sportEntityIds[sportType],
          isPinned: li < 5,
        },
      });

      const season = await prisma.season.create({
        data: {
          name: "2024/25",
          startDate: new Date("2024-08-01"),
          endDate: new Date("2025-05-30"),
          isCurrent: true,
          leagueId: league.id,
        },
      });

      // Determine team count
      const teamCount = getTeamCount(sport, leagueName);
      const realTeamsList = REAL_TEAMS[leagueName];

      for (let ti = 0; ti < teamCount; ti++) {
        let teamName: string;
        if (realTeamsList && ti < realTeamsList.length) {
          teamName = realTeamsList[ti];
        } else {
          const suffix = sport === "FOOTBALL" ? " FC" : sport === "BASKETBALL" ? " Hoops" : sport === "HOCKEY" ? " HC" : " TC";
          teamName = faker.location.city() + suffix;
        }

        const slugBase = faker.helpers.slugify(`${teamName} ${leagueName} ${sport}`).toLowerCase().substring(0, 80);

        const team = await prisma.team.create({
          data: {
            id: faker.string.uuid(),
            name: teamName,
            shortName: teamName.replace(/[^A-Za-z ]/g, "").split(" ").map((w: string) => w[0] || "").join("").substring(0, 3).toUpperCase(),
            slug: `${slugBase}-${faker.string.alphanumeric(4)}`,
            logo: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(teamName)}&backgroundColor=000000,111111&textColor=ffffff`,
            country: "International",
            city: teamName.split(" ")[0],
            leagues: { connect: { id: league.id } },
          },
        });
        
        leagueTeams.push(team.id);

        await prisma.standing.create({
          data: {
            position: ti + 1,
            teamId: team.id,
            seasonId: season.id,
            played: r(30, 38),
            won: r(8, 28),
            drawn: r(3, 12),
            lost: r(4, 15),
            goalsFor: r(25, 90),
            goalsAgainst: r(15, 75),
            points: r(30, 90),
          },
        });

        // Generate players
        const playerCount = getPlayerCount(sport);
        for (let pi = 0; pi < playerCount; pi++) {
          const playerId = faker.string.uuid();
          const fullName = faker.person.fullName();
          const position = assignPosition(sport, pi, playerCount);
          const age = r(17, 40);
          const currentValue = r(100, 200000);

          playerBatch.push({
            id: playerId,
            name: fullName,
            slug: `${faker.helpers.slugify(fullName).toLowerCase()}-${faker.string.alphanumeric(6)}`,
            position,
            nationality: faker.location.country(),
            shirtNumber: r(1, 99),
            height: r(165, 215),
            weight: r(60, 115),
            marketValue: currentValue,
            image: null, // null = show stylish initials in UI
            bio: `${fullName} є професійним спортсменом, що виступає за ${teamName}.`,
            teamId: team.id,
            extendedData: {
              overallRating: r(60, 97),
              detailedAttributes: generateDetailedAttributes(sportType, position),
              marketValueHistory: generateMarketValueHistory(currentValue, age),
            },
          });

          statsBatch.push({
            id: faker.string.uuid(),
            seasonName: "2024/25",
            playerId,
            appearances: r(5, sport === "FOOTBALL" ? 38 : sport === "BASKETBALL" ? 82 : sport === "HOCKEY" ? 82 : 20),
            minutesPlayed: r(100, 3500),
            goals: r(0, sport === "FOOTBALL" ? 30 : 25),
            assists: r(0, 20),
          });

          if (playerBatch.length >= BATCH_SIZE) {
            await flushBatches();
          }
        }
      }

      // Generate 15 matches for the league using random teams
      let matchesBatch = [];
      for (let m = 0; m < 15; m++) {
        if (leagueTeams.length < 2) break;
        const t1 = leagueTeams[Math.floor(Math.random() * leagueTeams.length)];
        const t2 = leagueTeams[Math.floor(Math.random() * leagueTeams.length)];
        if (t1 !== t2) {
          matchesBatch.push({
            id: faker.string.uuid(),
            sportType: sportType,
            status: MatchStatus.FINISHED,
            leagueId: league.id,
            seasonId: season.id,
            homeTeamId: t1,
            awayTeamId: t2,
            homeScore: r(0, 5),
            awayScore: r(0, 5),
            minute: 90,
            startTime: new Date(Date.now() - r(1, 30) * 86400000), // Random past 30 days
            isLiveHighlight: false,
          });
        }
      }
      if (matchesBatch.length > 0) {
        await prisma.match.createMany({ data: matchesBatch, skipDuplicates: true });
      }

      process.stdout.write(".");
    }
  }

  await flushBatches();
  console.log("\n\n✅ Seeding completed!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
