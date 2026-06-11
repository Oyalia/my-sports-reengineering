import 'dotenv/config';
import { MatchStatus, SportType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { faker } from '@faker-js/faker';
const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// ── Team strength ratings (position in REAL_TEAMS → strength) ──
const STRENGTH: Record<string, Record<string, number>> = {
  "Premier League": {
    "Manchester City":95,"Arsenal":92,"Liverpool":91,"Aston Villa":86,"Tottenham":85,
    "Chelsea":84,"Newcastle":83,"Manchester United":82,"West Ham":78,"Brighton":77,
    "Wolves":75,"Fulham":74,"Bournemouth":73,"Crystal Palace":72,"Brentford":71,
    "Everton":68,"Nottm Forest":67,"Luton":58,"Burnley":55,"Sheffield United":52,
  },
  "La Liga": {
    "Real Madrid":95,"Barcelona":93,"Atletico Madrid":88,"Girona":82,"Athletic Club":80,
    "Real Sociedad":79,"Real Betis":78,"Villarreal":77,"Valencia":74,"Alaves":68,
    "Osasuna":67,"Getafe":66,"Celta Vigo":65,"Sevilla":76,"Mallorca":64,
    "Las Palmas":62,"Rayo Vallecano":63,"Leganes":58,"Valladolid":56,"Espanyol":55,
  },
  "Serie A": {
    "Inter Milan":93,"Juventus":90,"AC Milan":88,"Atalanta":86,"Fiorentina":80,
    "Bologna":79,"Roma":82,"Lazio":81,"Torino":72,"Napoli":85,
    "Monza":65,"Lecce":63,"Genoa":66,"Cagliari":64,"Udinese":68,
    "Frosinone":56,"Empoli":62,"Hellas Verona":60,"Sassuolo":58,"Salernitana":52,
  },
  "Bundesliga": {
    "Bayer Leverkusen":94,"Bayern Munich":93,"Stuttgart":85,"Borussia Dortmund":88,
    "RB Leipzig":86,"Hoffenheim":74,"Eintracht Frankfurt":78,"FC Heidenheim":68,
    "Freiburg":76,"Werder Bremen":73,"Augsburg":66,"Borussia Monchengladbach":70,
    "Union Berlin":71,"Bochum":60,"Wolfsburg":72,"Mainz":69,"Cologne":58,"Darmstadt":54,
  },
  "Ligue 1": {
    "Paris Saint-Germain":96,"Monaco":85,"Brest":82,"Lille":83,"Nice":80,
    "Lyon":81,"Marseille":84,"Lens":78,"Reims":68,"Rennes":74,
    "Montpellier":66,"Toulouse":70,"Strasbourg":69,"Nantes":67,"Metz":62,
    "Lorient":60,"Clermont":58,"Le Havre":56,
  },
};

const REFEREES = [
  "М. Олівер","А. Тейлор","Д. Скомі","Ф. Цвайєр","К. Турпін",
  "А. Ернандес","С. Марчініак","Д. Орсато","Ф. Летексьє","І. Абдулов",
];
const STADIUMS: Record<string, string> = {
  "Manchester City":"Етіхад Стедіум","Arsenal":"Емірейтс","Liverpool":"Енфілд",
  "Chelsea":"Стемфорд Брідж","Real Madrid":"Сантьяго Бернабеу",
  "Barcelona":"Камп Ноу","Inter Milan":"Сан Сіро","Juventus":"Альянц Стедіум",
  "Bayern Munich":"Альянц Арена","Paris Saint-Germain":"Парк де Пренс",
  "AC Milan":"Сан Сіро","Borussia Dortmund":"Сігнал Ідуна Парк",
};

// ── Round-robin generator ──
function roundRobin(teamIds: string[]): [string,string][][] {
  const teams = [...teamIds];
  if (teams.length % 2 !== 0) teams.push("BYE");
  const n = teams.length;
  const rounds: [string,string][][] = [];
  for (let round = 0; round < n - 1; round++) {
    const pairs: [string,string][] = [];
    for (let i = 0; i < n / 2; i++) {
      const home = teams[i], away = teams[n - 1 - i];
      if (home !== "BYE" && away !== "BYE") pairs.push([home, away]);
    }
    rounds.push(pairs);
    // rotate: fix first, rotate rest
    const last = teams.pop()!;
    teams.splice(1, 0, last);
  }
  // Second half: reverse home/away
  const secondHalf = rounds.map(rd => rd.map(([h,a]) => [a,h] as [string,string]));
  return [...rounds, ...secondHalf];
}

// ── Simulate match score based on strengths ──
function simulateScore(hStr: number, aStr: number): { hg: number; ag: number } {
  const diff = (hStr - aStr) / 100;
  const homeAdv = 0.15;
  const hExpected = 1.3 + diff * 2 + homeAdv;
  const aExpected = 1.3 - diff * 2;
  const poisson = (lambda: number) => {
    let L = Math.exp(-Math.max(0.2, lambda)), k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  };
  return { hg: Math.min(poisson(hExpected), 7), ag: Math.min(poisson(Math.max(0.3, aExpected)), 7) };
}

async function main() {
  console.log("🗑️  Clearing old football match data...");
  const fLeagues = await prisma.league.findMany({ where: { sportType: 'FOOTBALL' }, include: { seasons: true } });
  const fLeagueIds = fLeagues.map(l => l.id);
  const fSeasonIds = fLeagues.flatMap(l => l.seasons.map(s => s.id));

  await prisma.matchEvent.deleteMany({ where: { match: { leagueId: { in: fLeagueIds } } } });
  await prisma.matchResult.deleteMany({ where: { match: { leagueId: { in: fLeagueIds } } } });
  await prisma.favoriteMatch.deleteMany({ where: { match: { leagueId: { in: fLeagueIds } } } });
  await prisma.match.deleteMany({ where: { leagueId: { in: fLeagueIds } } });
  await prisma.standing.deleteMany({ where: { seasonId: { in: fSeasonIds } } });
  console.log("✅ Cleared football data.");

  // Get all football leagues with their teams and players
  const leagues = await prisma.league.findMany({
    where: { sportType: 'FOOTBALL' },
    include: {
      teams: {
        include: {
          players: { select: { id: true, name: true, position: true }, take: 30 },
        },
      },
      seasons: { where: { isCurrent: true }, take: 1 },
    },
  });

  const KEPT_ROUNDS = 40; // store all rounds
  const FUTURE_ROUNDS = 2; // of those, last N are SCHEDULED

  for (const league of leagues) {
    const strengthMap = STRENGTH[league.name];
    if (!strengthMap || league.teams.length < 4) {
      console.log(`⏭️  Skipping ${league.name} (no strength data or too few teams)`);
      continue;
    }

    const season = league.seasons[0];
    if (!season) { console.log(`⏭️  No season for ${league.name}`); continue; }

    console.log(`\n⚽ Simulating ${league.name} (${league.teams.length} teams)...`);

    const teamIds = league.teams.map(t => t.id);
    const teamMap = new Map(league.teams.map(t => [t.id, t]));
    const nameToId = new Map(league.teams.map(t => [t.name, t.id]));
    const idStrength = new Map<string, number>();
    for (const t of league.teams) {
      idStrength.set(t.id, strengthMap[t.name] ?? 65);
    }

    // Generate full round-robin schedule
    const allRounds = roundRobin(teamIds);
    const totalRounds = allRounds.length;
    console.log(`  📅 ${totalRounds} rounds total, keeping last ${KEPT_ROUNDS}`);

    // Simulate ALL rounds in memory for standings
    type SimMatch = { round: number; home: string; away: string; hg: number; ag: number };
    const allSimulated: SimMatch[] = [];

    for (let ri = 0; ri < totalRounds; ri++) {
      for (const [homeId, awayId] of allRounds[ri]) {
        const hStr = idStrength.get(homeId) ?? 65;
        const aStr = idStrength.get(awayId) ?? 65;
        const { hg, ag } = simulateScore(hStr, aStr);
        allSimulated.push({ round: ri + 1, home: homeId, away: awayId, hg, ag });
      }
    }

    // ── Compute standings from ALL simulated matches ──
    const stats = new Map<string, { w:number; d:number; l:number; gf:number; ga:number; form: string[] }>();
    for (const tid of teamIds) stats.set(tid, { w:0, d:0, l:0, gf:0, ga:0, form:[] });

    for (const m of allSimulated) {
      const hs = stats.get(m.home)!, as_ = stats.get(m.away)!;
      hs.gf += m.hg; hs.ga += m.ag;
      as_.gf += m.ag; as_.ga += m.hg;
      if (m.hg > m.ag) { hs.w++; as_.l++; hs.form.push('W'); as_.form.push('L'); }
      else if (m.hg < m.ag) { hs.l++; as_.w++; hs.form.push('L'); as_.form.push('W'); }
      else { hs.d++; as_.d++; hs.form.push('D'); as_.form.push('D'); }
    }

    // Sort by points, then GD, then GF
    const sorted = [...stats.entries()].sort((a, b) => {
      const pa = a[1].w * 3 + a[1].d, pb = b[1].w * 3 + b[1].d;
      if (pa !== pb) return pb - pa;
      const gda = a[1].gf - a[1].ga, gdb = b[1].gf - b[1].ga;
      if (gda !== gdb) return gdb - gda;
      return b[1].gf - a[1].gf;
    });

    // Write standings
    const standingsData = sorted.map(([tid, s], i) => ({
      id: faker.string.uuid(),
      position: i + 1,
      teamId: tid,
      seasonId: season.id,
      played: s.w + s.d + s.l,
      won: s.w, drawn: s.d, lost: s.l,
      goalsFor: s.gf, goalsAgainst: s.ga,
      goalDifference: s.gf - s.ga,
      points: s.w * 3 + s.d,
      form: s.form.slice(-5).join(''),
    }));
    await prisma.standing.createMany({ data: standingsData });
    console.log(`  📊 Standings written (${standingsData.length} teams)`);

    // ── Store only last KEPT_ROUNDS rounds in DB ──
    const startRound = Math.max(0, totalRounds - KEPT_ROUNDS);
    const keptMatches = allSimulated.filter(m => m.round > startRound);
    const futureThreshold = totalRounds - FUTURE_ROUNDS;

    // Date calculation: center kept rounds around today
    // futureThreshold round happens TODAY (LIVE), previous are FINISHED, next are SCHEDULED
    const daysBetweenRounds = 2;

    const matchBatch: any[] = [];
    const eventBatch: any[] = [];
    const resultBatch: any[] = [];

    for (const m of keptMatches) {
      const roundIdx = m.round - startRound - 1; // 0-based within kept
      const isFuture = m.round > futureThreshold;
      const isLive = m.round === futureThreshold;
      
      const daysOffset = (m.round - futureThreshold) * daysBetweenRounds;
      const matchDate = new Date(Date.now() + daysOffset * 86400000);
      
      // Randomize kickoff time
      matchDate.setHours(r(14, 21), r(0, 1) === 0 ? 0 : 30, 0, 0);

      const matchId = faker.string.uuid();
      const homeTeam = teamMap.get(m.home)!;
      const awayTeam = teamMap.get(m.away)!;

      const finalStatus = isFuture ? MatchStatus.SCHEDULED : isLive ? MatchStatus.LIVE : MatchStatus.FINISHED;
      const matchMinute = isFuture ? null : (isLive ? r(1, 89) : 90);

      matchBatch.push({
        id: matchId,
        sportType: SportType.FOOTBALL,
        status: finalStatus,
        leagueId: league.id,
        seasonId: season.id,
        homeTeamId: m.home,
        awayTeamId: m.away,
        homeScore: isFuture ? null : m.hg,
        awayScore: isFuture ? null : m.ag,
        minute: matchMinute,
        round: `Тур ${m.round}`,
        venue: STADIUMS[homeTeam.name] ?? `${homeTeam.name} Стадіон`,
        attendance: r(15000, 85000),
        referee: faker.helpers.arrayElement(REFEREES),
        startTime: matchDate,
        isLiveHighlight: isLive && r(0, 1) === 1,
      });

      if (!isFuture) {
        // MatchResult with extended stats
        const possession = r(35, 65);
        resultBatch.push({
          id: faker.string.uuid(),
          matchId,
          homeScore: m.hg, awayScore: m.ag,
          winner: m.hg > m.ag ? 'HOME' : m.hg < m.ag ? 'AWAY' : 'DRAW',
          extendedStats: {
            possession: [possession, 100 - possession],
            shots: [r(5, 20), r(5, 20)],
            shotsOnTarget: [r(1, 10), r(1, 10)],
            corners: [r(1, 12), r(1, 12)],
            fouls: [r(5, 18), r(5, 18)],
            offsides: [r(0, 5), r(0, 5)],
            passAccuracy: [r(72, 93), r(72, 93)],
          },
        });

        // Generate events
        const homePlayers = homeTeam.players;
        const awayPlayers = awayTeam.players;
        const pickPlayer = (players: typeof homePlayers, positions?: string[]) => {
          const pool = positions ? players.filter(p => positions.includes(p.position)) : players;
          return (pool.length > 0 ? pool : players)[r(0, Math.max(0, (pool.length || players.length) - 1))];
        };

        const maxMinute = matchMinute ?? 90;
        
        // Goals
        const generateGoals = (count: number, team: 'HOME' | 'AWAY') => {
          const minutes = Array.from({ length: count }, () => r(1, maxMinute)).sort((a, b) => a - b);
          for (const minute of minutes) {
            const players = team === 'HOME' ? homePlayers : awayPlayers;
            const scorer = pickPlayer(players, ['FORWARD','MIDFIELDER']);
            const assister = pickPlayer(players.filter(p => p.id !== scorer?.id));
            if (scorer) eventBatch.push({
              id: faker.string.uuid(), matchId, type: 'GOAL', minute,
              playerName: scorer.name, playerId: scorer.id,
              player2Name: assister?.name ?? null, player2Id: assister?.id ?? null,
              team,
            });
          }
        };
        
        generateGoals(m.hg, 'HOME');
        generateGoals(m.ag, 'AWAY');
        // Yellow cards (2-5 per match)
        const yellowCount = r(2, 5);
        for (let y = 0; y < yellowCount; y++) {
          const isHome = Math.random() > 0.5;
          const p = pickPlayer(isHome ? homePlayers : awayPlayers, ['DEFENDER','MIDFIELDER']);
          if (p) eventBatch.push({
            id: faker.string.uuid(), matchId, type: 'YELLOW_CARD',
            minute: r(1, maxMinute), playerName: p.name, playerId: p.id,
            team: isHome ? 'HOME' : 'AWAY',
          });
        }
        // Red card (10% chance)
        if (Math.random() < 0.1) {
          const isHome = Math.random() > 0.5;
          const p = pickPlayer(isHome ? homePlayers : awayPlayers);
          if (p) eventBatch.push({
            id: faker.string.uuid(), matchId, type: 'RED_CARD',
            minute: r(Math.min(30, maxMinute), Math.min(88, maxMinute)), playerName: p.name, playerId: p.id,
            team: isHome ? 'HOME' : 'AWAY',
          });
        }
        // Substitutions
        for (const side of ['HOME', 'AWAY'] as const) {
          const pl = side === 'HOME' ? homePlayers : awayPlayers;
          const used = new Set<string>();
          const subCount = maxMinute < 45 ? r(0, 1) : maxMinute < 70 ? r(1, 3) : r(3, 5);
          const subMinutes = Array.from({ length: subCount }, () => r(Math.min(45, maxMinute), maxMinute)).sort((a, b) => a - b);
          
          for (const minute of subMinutes) {
            const out = pl.find(p => !used.has(p.id));
            const inn = pl.find(p => !used.has(p.id) && p.id !== out?.id);
            if (out && inn) {
              used.add(out.id); used.add(inn.id);
              eventBatch.push({
                id: faker.string.uuid(), matchId, type: 'SUBSTITUTION',
                minute, playerName: out.name, playerId: out.id,
                player2Name: inn.name, player2Id: inn.id, team: side,
              });
            }
          }
        }
      }
    }

    // Batch insert
    await prisma.match.createMany({ data: matchBatch, skipDuplicates: true });
    console.log(`  🏟️  ${matchBatch.length} matches created`);

    // Insert results in chunks
    for (let i = 0; i < resultBatch.length; i += 500) {
      await prisma.matchResult.createMany({ data: resultBatch.slice(i, i + 500), skipDuplicates: true });
    }
    console.log(`  📋 ${resultBatch.length} match results created`);

    // Insert events in chunks
    for (let i = 0; i < eventBatch.length; i += 500) {
      await prisma.matchEvent.createMany({ data: eventBatch.slice(i, i + 500), skipDuplicates: true });
    }
    console.log(`  ⚡ ${eventBatch.length} match events created`);
  }

  console.log("\n\n✅ Season simulation complete!");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

