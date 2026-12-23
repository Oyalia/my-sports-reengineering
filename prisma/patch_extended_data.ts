/**
 * patch_extended_data.ts
 * Fixes transfers so the MOST RECENT entry always shows arrival at the player's
 * current team. Adds richer injury history spread across 2018-2025.
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

interface InjuryRecord {
  type: string;
  severity: string;
  severityColor: string;
  durationDays: number;
  date: string;
  status: string;
}

interface TransferRecord {
  season: string;
  date: string;
  from: string;
  to: string;
  fee: string;
  type: string;
}

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL }))
    : undefined,
});

const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(arr: T[]): T => arr[r(0, arr.length - 1)];

// ─── Injury Types ─────────────────────────────────────────────────────────────
const INJURY_TYPES = [
  { name: "Розтягнення зв'язок гомілкостопу", severity: "medium", minDays: 14, maxDays: 35 },
  { name: "Травма підколінного сухожилля",    severity: "high",   minDays: 21, maxDays: 56 },
  { name: "Розрив хрестоподібних зв'язок",    severity: "critical", minDays: 180, maxDays: 365 },
  { name: "М'язовий розтяг стегна",           severity: "medium", minDays: 10, maxDays: 28 },
  { name: "Забій ребер",                      severity: "low",    minDays: 5,  maxDays: 14 },
  { name: "Перелом плесневої кістки",         severity: "high",   minDays: 35, maxDays: 70 },
  { name: "М'язовий спазм спини",             severity: "low",    minDays: 3,  maxDays: 10 },
  { name: "Забій гомілки",                    severity: "low",    minDays: 5,  maxDays: 14 },
  { name: "Травма паху",                      severity: "medium", minDays: 14, maxDays: 28 },
  { name: "Струс мозку",                      severity: "medium", minDays: 7,  maxDays: 21 },
  { name: "Вивих плеча",                      severity: "medium", minDays: 21, maxDays: 42 },
  { name: "Розтягнення м'язів литки",         severity: "low",    minDays: 7,  maxDays: 21 },
  { name: "Запалення ахіллового сухожилля",   severity: "medium", minDays: 14, maxDays: 42 },
  { name: "Перелом пальця ноги",              severity: "low",    minDays: 7,  maxDays: 21 },
  { name: "Контузія коліна",                  severity: "medium", minDays: 10, maxDays: 25 },
];

const SEVERITY_COLOR: Record<string, string> = {
  low: "#10b981", medium: "#f59e0b", high: "#ee2e24", critical: "#7c3aed"
};

/**
 * Generate realistic injury history spread across 2018-2025.
 * Each player gets 2-6 injuries, one per ~season, no duplicates in same year.
 */
function genInjuries(): InjuryRecord[] {
  const count = r(2, 6);
  const usedYears = new Set<number>();
  const injuries: InjuryRecord[] = [];

  for (let i = 0; i < count; i++) {
    const inj = INJURY_TYPES[r(0, INJURY_TYPES.length - 1)];
    let year: number;
    let tries = 0;
    do {
      year = r(2018, 2025);
      tries++;
    } while (usedYears.has(year) && tries < 20);
    usedYears.add(year);

    const month = String(r(1, 12)).padStart(2, '0');
    const day   = String(r(1, 28)).padStart(2, '0');

    // Only the most recent one (2025) can be active
    const isActive = year === 2025 && i === 0 && Math.random() > 0.75;

    injuries.push({
      type:          inj.name,
      severity:      inj.severity,
      severityColor: SEVERITY_COLOR[inj.severity],
      durationDays:  r(inj.minDays, inj.maxDays),
      date:          `${day}.${month}.${year}`,
      status:        isActive ? 'active' : 'recovered',
    });
  }

  // Sort descending by date (newest first)
  return injuries.sort((a, b) => {
    const [da, ma, ya] = a.date.split('.').map(Number);
    const [db, mb, yb] = b.date.split('.').map(Number);
    return (yb - ya) || (mb - ma) || (db - da);
  });
}

// ─── Club Pool ────────────────────────────────────────────────────────────────
const YOUTH_CLUBS = ['Академія', 'Молодіжна ліга', 'Юнацький клуб'];
const CLUB_POOL = [
  "Manchester City", "Arsenal", "Liverpool", "Chelsea", "Tottenham", "Aston Villa",
  "Real Madrid", "Barcelona", "Atlético Madrid", "Sevilla", "Valencia", "Villarreal",
  "Bayern Munich", "Borussia Dortmund", "RB Leipzig", "Leverkusen", "Frankfurt",
  "PSG", "Marseille", "Lyon", "Monaco", "Lille",
  "Juventus", "Inter Milan", "AC Milan", "Napoli", "Roma", "Lazio",
  "Ajax", "PSV", "Feyenoord", "Porto", "Benfica", "Sporting CP",
  "Динамо Київ", "Шахтар Донецьк", "Fenerbahçe", "Galatasaray",
];

/**
 * Generate a chronologically correct transfer chain:
 * - Starts from youth club / free agent (earliest entry)
 * - Each step moves forward in time
 * - The FINAL (most recent) entry is always: from: <prev club>, to: <currentTeam>
 */
function genTransfers(currentTeam: string): TransferRecord[] {
  const steps = r(2, 4);
  // Build chain from oldest to newest
  const chain: string[] = [pick(YOUTH_CLUBS)]; // Start: youth club
  // Middle clubs
  for (let i = 0; i < steps - 1; i++) {
    const pool = CLUB_POOL.filter(c => c !== chain[chain.length - 1] && c !== currentTeam);
    chain.push(pick(pool));
  }
  // End: current team
  chain.push(currentTeam);

  // Assign years ascending from 2012 to 2025
  const startYear = r(2010, 2018);
  const yearStep = Math.floor((2025 - startYear) / chain.length) || 1;

  const transfers: TransferRecord[] = [];
  for (let i = 1; i < chain.length; i++) {
    const from = chain[i - 1];
    const to   = chain[i];
    const year = Math.min(2025, startYear + (i - 1) * yearStep + r(0, 1));
    const month = pick(['01', '07', '08']);
    const day   = pick(['01', '15', '31']);

    // First move (from youth) = free; last move (to current team) biased to real transfer
    const isFirst = i === 1;
    const isLast  = i === chain.length - 1;
    const feeRoll = r(1, 10);
    let fee: string;
    let type: string;
    if (isFirst) {
      fee = 'Вільний агент'; type = 'free';
    } else if (!isLast && feeRoll <= 2) {
      fee = 'Оренда'; type = 'loan';
    } else {
      const amount = r(1, 90);
      fee = `€${amount}M`; type = 'transfer';
    }

    transfers.push({
      season: `${year}/${String(year + 1).slice(2)}`,
      date:   `${day}.${month}.${year}`,
      from, to, fee, type,
    });
  }

  // Sort descending (newest first) for display
  return transfers.reverse();
}

// ─── Hardcoded real transfers ─────────────────────────────────────────────────
const REAL_TRANSFERS: Record<string, TransferRecord[]> = {
  "Erling Haaland": [
    { season: "2022/23", date: "01.07.2022", from: "Borussia Dortmund", to: "Manchester City", fee: "€60M",   type: "transfer" },
    { season: "2020/21", date: "20.01.2020", from: "RB Salzburg",       to: "Borussia Dortmund", fee: "€20M", type: "transfer" },
    { season: "2019/20", date: "01.07.2019", from: "Molde FK",          to: "RB Salzburg",   fee: "€3M",      type: "transfer" },
    { season: "2016/17", date: "01.07.2016", from: "Bryne FK Academy",  to: "Molde FK",      fee: "Вільний агент", type: "free" },
  ],
  "Kevin De Bruyne": [
    { season: "2015/16", date: "30.08.2015", from: "VfL Wolfsburg",  to: "Manchester City", fee: "€76.6M", type: "transfer" },
    { season: "2014/15", date: "03.01.2014", from: "Chelsea",        to: "VfL Wolfsburg",   fee: "€21.5M", type: "transfer" },
    { season: "2012/13", date: "01.01.2012", from: "RC Genk",        to: "Chelsea",         fee: "€9M",    type: "transfer" },
    { season: "2010/11", date: "01.07.2010", from: "Genk Academy",   to: "RC Genk",         fee: "Вільний агент", type: "free" },
  ],
  "Bukayo Saka": [
    { season: "2023/24", date: "15.06.2023", from: "Arsenal",         to: "Arsenal",  fee: "Продовження контракту", type: "renewal" },
    { season: "2019/20", date: "01.07.2019", from: "Arsenal Academy", to: "Arsenal",  fee: "Академія", type: "free" },
  ],
  "Martin Ødegaard": [
    { season: "2021/22", date: "09.08.2021", from: "Real Madrid",    to: "Arsenal",      fee: "€35M",  type: "transfer" },
    { season: "2020/21", date: "26.01.2021", from: "Real Madrid",    to: "Arsenal",      fee: "Оренда", type: "loan" },
    { season: "2015/16", date: "23.01.2015", from: "Strømsgodset",   to: "Real Madrid",  fee: "€3M",   type: "transfer" },
    { season: "2013/14", date: "01.07.2013", from: "Strøm. Academy", to: "Strømsgodset", fee: "Вільний агент", type: "free" },
  ],
  "Vinicius Junior": [
    { season: "2018/19", date: "01.07.2018", from: "Flamengo",       to: "Real Madrid", fee: "€45M", type: "transfer" },
    { season: "2016/17", date: "01.07.2016", from: "Flamengo Academy", to: "Flamengo",  fee: "Академія", type: "free" },
  ],
  "Jude Bellingham": [
    { season: "2023/24", date: "14.06.2023", from: "Borussia Dortmund", to: "Real Madrid",      fee: "€103M", type: "transfer" },
    { season: "2020/21", date: "20.07.2020", from: "Birmingham City",   to: "Borussia Dortmund", fee: "€25M",  type: "transfer" },
    { season: "2018/19", date: "01.07.2018", from: "Birmingham Academy", to: "Birmingham City",  fee: "Академія", type: "free" },
  ],
  "Lamine Yamal": [
    { season: "2023/24", date: "01.07.2023", from: "Barcelona B",  to: "Barcelona", fee: "Академія", type: "free" },
    { season: "2021/22", date: "01.07.2021", from: "Barça Academy", to: "Barcelona B", fee: "Академія", type: "free" },
  ],
  "Robert Lewandowski": [
    { season: "2022/23", date: "19.07.2022", from: "Bayern Munich",       to: "Barcelona",     fee: "€45M", type: "transfer" },
    { season: "2014/15", date: "01.07.2014", from: "Borussia Dortmund",   to: "Bayern Munich", fee: "Вільний агент", type: "free" },
    { season: "2010/11", date: "01.07.2010", from: "Lech Poznań",         to: "Borussia Dortmund", fee: "€4.5M", type: "transfer" },
  ],
  "Pedri": [
    { season: "2020/21", date: "03.08.2020", from: "Las Palmas",   to: "Barcelona", fee: "€5M", type: "transfer" },
    { season: "2018/19", date: "01.07.2018", from: "Las Palmas B", to: "Las Palmas", fee: "Вільний агент", type: "free" },
  ],
  "Gavi": [
    { season: "2021/22", date: "01.07.2021", from: "Barcelona B",  to: "Barcelona", fee: "Академія", type: "free" },
    { season: "2019/20", date: "01.07.2019", from: "Barça Academy", to: "Barcelona B", fee: "Академія", type: "free" },
  ],
  "Raphinha": [
    { season: "2022/23", date: "13.07.2022", from: "Leeds United",  to: "Barcelona", fee: "€58M", type: "transfer" },
    { season: "2020/21", date: "16.09.2020", from: "Stade Rennais", to: "Leeds United", fee: "€17M", type: "transfer" },
    { season: "2019/20", date: "01.07.2019", from: "Vitória Guimarães", to: "Stade Rennais", fee: "€22M", type: "transfer" },
  ],
  "Phil Foden": [
    { season: "2016/17", date: "01.07.2016", from: "Manchester City Academy", to: "Manchester City", fee: "Академія", type: "free" },
  ],
  "Rodri": [
    { season: "2019/20", date: "03.07.2019", from: "Atlético Madrid", to: "Manchester City",   fee: "€70M", type: "transfer" },
    { season: "2018/19", date: "01.07.2018", from: "Villarreal",      to: "Atlético Madrid",   fee: "€20M", type: "transfer" },
    { season: "2016/17", date: "01.07.2016", from: "Villarreal B",    to: "Villarreal",         fee: "Вільний агент", type: "free" },
  ],
};

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🔧 Patching transfers (logical) & injuries (richer)...');

  const players = await prisma.player.findMany({
    select: { id: true, name: true, teamId: true, extendedData: true },
  });
  console.log(`  Total players: ${players.length}`);

  // Pre-fetch team names to avoid N+1
  const teamMap = new Map<string, string>();
  const teams = await prisma.team.findMany({ select: { id: true, name: true } });
  teams.forEach(t => teamMap.set(t.id, t.name));

  // Batch updates (Prisma doesn't support bulk JSON update, so chunk via Promise.all)
  const CHUNK = 50;
  let patched = 0;

  for (let i = 0; i < players.length; i += CHUNK) {
    const chunk = players.slice(i, i + CHUNK);
    await Promise.all(chunk.map(async p => {
      const ext = (p.extendedData && typeof p.extendedData === "object"
        ? (p.extendedData as Record<string, unknown>)
        : {}) as Prisma.JsonObject;
      const teamName = p.teamId ? (teamMap.get(p.teamId) ?? 'Unknown') : 'Unknown';

      const newTransfers = REAL_TRANSFERS[p.name] ?? genTransfers(teamName);
      const newInjuries  = genInjuries();

      await prisma.player.update({
        where: { id: p.id },
        data: {
          extendedData: {
            ...ext,
            transfers: newTransfers as unknown as Prisma.JsonArray,
            injuries: newInjuries as unknown as Prisma.JsonArray,
          },
        }
      });
    }));

    patched += chunk.length;
    if (patched % 500 === 0 || patched === players.length) {
      console.log(`  ✓ ${patched}/${players.length}`);
    }
  }

  console.log(`✅ Done! Patched ${patched} players.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
