import { PrismaClient, SportType, MatchStatus, PlayerPosition, NewsCategory } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { faker } from "@faker-js/faker"; // Will install this

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL ? new PrismaPg({ connectionString: process.env.DATABASE_URL }) : undefined,
});

// Utility to generate random number between min and max
const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateDetailedAttributes = (sport: SportType, position: PlayerPosition) => {
  const base = position === PlayerPosition.GOALKEEPER ? 40 : 60;
  const attr = (b = base, v = 30) => Math.min(99, r(b, b + v));

  if (sport === SportType.FOOTBALL) {
    return {
      PAC: { overall: attr(70), acceleration: attr(70), sprintSpeed: attr(70) },
      SHO: { overall: attr(), positioning: attr(), finishing: attr(), shotPower: attr(), longShots: attr(), volleys: attr(), penalties: attr() },
      PAS: { overall: attr(), vision: attr(), crossing: attr(), fkAcc: attr(), shortPass: attr(), longPass: attr(), curve: attr() },
      DRI: { overall: attr(), agility: attr(), balance: attr(), reactions: attr(), ballControl: attr(), dribbling: attr(), composure: attr() },
      DEF: { overall: attr(40, 50), interceptions: attr(40, 50), headingAcc: attr(40, 50), defAwareness: attr(40, 50), standTackle: attr(40, 50), slideTackle: attr(40, 50) },
      PHY: { overall: attr(60), jumping: attr(60), stamina: attr(60), strength: attr(60), aggression: attr(60) }
    };
  }
  if (sport === SportType.BASKETBALL) {
    return {
      SHT: { overall: attr(), threePt: attr(), midRange: attr(), freeThrow: attr() },
      FIN: { overall: attr(), layup: attr(), dunk: attr(), postHook: attr() },
      PLY: { overall: attr(), passAcc: attr(), ballHandle: attr(), speedWithBall: attr() },
      DEF: { overall: attr(), interior: attr(), perimeter: attr(), steal: attr(), block: attr() },
      REB: { overall: attr(), offensive: attr(), defensive: attr() },
      ATH: { overall: attr(70), speed: attr(70), acceleration: attr(70), strength: attr(70), vertical: attr(70), stamina: attr(70) }
    };
  }
  return { overall: attr(70) };
};

const generatePositions = (sport: SportType) => {
  if (sport !== SportType.FOOTBALL) return null;
  const p = () => r(50, 95);
  return {
    ST: p(), LW: p(), RW: p(), CF: p(),
    CAM: p(), CM: p(), CDM: p(), LM: p(), RM: p(),
    LWB: p(), RWB: p(), LB: p(), RB: p(), CB: p(), GK: r(10, 30)
  };
};

const generateCareer = () => {
  const years = r(2, 6);
  const career = [];
  let currentYear = 2024;
  for (let i = 0; i < years; i++) {
    career.push({
      season: `${currentYear - 1}/${currentYear.toString().slice(2)}`,
      club: faker.company.name(),
      competition: "Pro League",
      apps: r(10, 40),
      goals: r(0, 20),
      assists: r(0, 15)
    });
    currentYear--;
  }
  return career;
};

async function main() {
  console.log("🌱 Starting MASSIVE seeding...");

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

  const sportEntities: Record<string, any> = {};
  for (const s of sports) {
    sportEntities[s.type] = await prisma.sportEntity.create({ data: s });
  }

  for (const s of sports) {
    console.log(`🏆 Generating 2 leagues for ${s.name}...`);
    for (let l = 1; l <= 2; l++) {
      const leagueName = faker.location.country() + " " + (l === 1 ? "Pro League" : "Championship");
      const league = await prisma.league.create({
        data: {
          id: faker.string.uuid(),
          name: leagueName,
          shortName: leagueName.substring(0, 3).toUpperCase(),
          country: faker.location.country(),
          countryCode: faker.location.countryCode(),
          logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(leagueName)}&background=random`,
          sportType: s.type,
          sportId: sportEntities[s.type].id,
          isPinned: l === 1
        }
      });

      const season = await prisma.season.create({
        data: { name: "2024/25", startDate: new Date("2024-08-01"), endDate: new Date("2025-05-30"), isCurrent: true, leagueId: league.id }
      });

      console.log(`👥 Generating 10 teams for ${league.name}...`);
      for (let t = 1; t <= 10; t++) {
        const teamCity = faker.location.city();
        const teamName = `${teamCity} ${faker.animal.type()}`;
        const team = await prisma.team.create({
          data: {
            id: faker.string.uuid(),
            name: teamName,
            shortName: teamCity.substring(0, 3).toUpperCase(),
            slug: faker.helpers.slugify(teamName).toLowerCase(),
            logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(teamName)}&background=random`,
            country: league.country,
            city: teamCity,
            leagues: { connect: { id: league.id } }
          }
        });

        await prisma.standing.create({
          data: {
            position: t, teamId: team.id, seasonId: season.id,
            played: 38, won: r(10, 30), drawn: r(5, 15), lost: r(5, 15),
            goalsFor: r(30, 80), goalsAgainst: r(20, 60), points: r(40, 90)
          }
        });

        const numPlayers = s.type === SportType.TENNIS ? 1 : 20;
        const playerPromises = [];
        
        for (let p = 1; p <= numPlayers; p++) {
          const isGK = p === 1 && s.type === SportType.FOOTBALL;
          const position = isGK ? PlayerPosition.GOALKEEPER : faker.helpers.arrayElement([PlayerPosition.FORWARD, PlayerPosition.MIDFIELDER, PlayerPosition.DEFENDER]);
          const firstName = faker.person.firstName("male");
          const lastName = faker.person.lastName("male");
          const fullName = `${firstName} ${lastName}`;
          const rating = r(65, 95);

          playerPromises.push(async () => {
            const player = await prisma.player.create({
              data: {
                name: fullName,
                slug: faker.helpers.slugify(`${fullName}-${team.id}-${p}`).toLowerCase(),
                position: position,
                nationality: faker.location.country(),
                shirtNumber: r(1, 99),
                height: r(170, 210),
                weight: r(65, 105),
                marketValue: r(1000, 150000),
                image: `https://avatar.iran.liara.run/public/${r(1,100)}`, // Reliable face avatar
                bio: faker.lorem.paragraph(),
                team: { connect: { id: team.id } },
                extendedData: {
                  overallRating: rating,
                  detailedAttributes: generateDetailedAttributes(s.type, position),
                  positionSuitability: generatePositions(s.type),
                  careerStats: generateCareer()
                } as any
              }
            });

            await prisma.playerStats.create({
              data: {
                seasonName: "2024/25", playerId: player.id,
                appearances: r(10, 38), minutesPlayed: r(900, 3420),
                goals: position === PlayerPosition.FORWARD ? r(5, 30) : r(0, 5),
                assists: r(0, 15),
                yellowCards: r(0, 10), redCards: r(0, 2)
              }
            });
          });
        }
        
        // Execute batch of players
        await Promise.all(playerPromises.map(fn => fn()));
      }
    }
  }
  console.log("✅ MASSIVE Seeding completed successfully!");
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
