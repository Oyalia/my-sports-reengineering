import { PrismaClient, MatchStatus, SportType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

interface RealSeasonStanding {
  intRank: string;
  strTeam: string;
}

interface RealSeasonData {
  name: string;
  standings?: RealSeasonStanding[];
}

interface RealLeagueData {
  name: string;
  seasons: RealSeasonData[];
}

interface SimulatedTeamStats {
  id: string;
  rating: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL }))
    : undefined,
});

function simulateScore(ratingA: number, ratingB: number) {
  // home advantage
  const homeAdv = 5;
  const aEffective = ratingA + homeAdv;
  const diff = aEffective - ratingB;
  
  // Base goals
  let goalsA = 0;
  let goalsB = 0;
  
  if (diff > 30) {
    goalsA = Math.floor(Math.random() * 3) + 2; // 2-4
    goalsB = Math.floor(Math.random() * 2);     // 0-1
  } else if (diff > 10) {
    goalsA = Math.floor(Math.random() * 3) + 1; // 1-3
    goalsB = Math.floor(Math.random() * 2);     // 0-1
  } else if (diff < -30) {
    goalsA = Math.floor(Math.random() * 2);
    goalsB = Math.floor(Math.random() * 3) + 2;
  } else if (diff < -10) {
    goalsA = Math.floor(Math.random() * 2);
    goalsB = Math.floor(Math.random() * 3) + 1;
  } else {
    // Draw or close
    const base = Math.floor(Math.random() * 3);
    goalsA = base + (Math.random() > 0.7 ? 1 : 0);
    goalsB = base + (Math.random() > 0.7 ? 1 : 0);
  }
  
  // random rare high scores
  if (Math.random() > 0.95) goalsA += 2;
  if (Math.random() > 0.95) goalsB += 2;
  
  return { goalsA, goalsB };
}

async function main() {
  const realSportsPath = path.join(__dirname, 'real_sports_data.json');
  const realSportsData = JSON.parse(fs.readFileSync(realSportsPath, "utf8")) as RealLeagueData[];

  for (const leagueName of ["Premier League", "La Liga"]) {
    console.log("Simulating", leagueName);
    const league = await prisma.league.findFirst({ where: { name: leagueName } });
    if (!league) continue;

    const realDataLeague = realSportsData.find((d) => d.name === leagueName);
    if (!realDataLeague) continue;

    const dbSeasons = await prisma.season.findMany({ where: { leagueId: league.id } });

    for (const dbSeason of dbSeasons) {
      console.log("  Season", dbSeason.name);

      const yr = parseInt(dbSeason.name.split("/")[0]);
      const jsonSeasonName = `${yr}-${yr + 1}`;
      const jsonSeason = realDataLeague.seasons.find((s) => s.name === jsonSeasonName);

      const teamRatings = new Map<string, number>();
      if (jsonSeason && jsonSeason.standings) {
        jsonSeason.standings.forEach((st) => {
          const rank = parseInt(st.intRank) || 20;
          teamRatings.set(st.strTeam, 100 - rank * 3);
        });
      }

      const allLeagueTeams = await prisma.team.findMany({
        where: { leagues: { some: { id: league.id } } },
      });

      if (allLeagueTeams.length === 0) continue;

      const teamStats = new Map<string, SimulatedTeamStats>();
      for (const t of allLeagueTeams) {
        let rating = teamRatings.get(t.name);
        if (rating === undefined) {
          rating = Math.floor(Math.random() * 20) + 40; // Default lower rating if not found
        }
        teamStats.set(t.id, {
          id: t.id,
          rating,
          played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0
        });
      }

      // Delete existing standings & matches for this season
      await prisma.standing.deleteMany({ where: { seasonId: dbSeason.id } });
      await prisma.match.deleteMany({ where: { seasonId: dbSeason.id } });

      const matchesToInsert = [];
      
      const teamsArr = Array.from(teamStats.values());
      const startDate = new Date(dbSeason.startDate).getTime();
      const endDate = new Date(dbSeason.endDate).getTime();

      // Double round-robin
      for (let i = 0; i < teamsArr.length; i++) {
        for (let j = 0; j < teamsArr.length; j++) {
          if (i === j) continue;
          
          const teamA = teamsArr[i];
          const teamB = teamsArr[j];
          
          const { goalsA, goalsB } = simulateScore(teamA.rating, teamB.rating);
          
          // Update stats
          teamA.played++; teamB.played++;
          teamA.goalsFor += goalsA; teamA.goalsAgainst += goalsB;
          teamB.goalsFor += goalsB; teamB.goalsAgainst += goalsA;
          
          if (goalsA > goalsB) { teamA.won++; teamA.points += 3; teamB.lost++; }
          else if (goalsA === goalsB) { teamA.drawn++; teamB.drawn++; teamA.points += 1; teamB.points += 1; }
          else { teamB.won++; teamB.points += 3; teamA.lost++; }
          
          const matchTime = new Date(startDate + Math.random() * (endDate - startDate));
          
          matchesToInsert.push({
            id: crypto.randomUUID(),
            sportType: SportType.FOOTBALL,
            status: MatchStatus.FINISHED,
            leagueId: league.id,
            seasonId: dbSeason.id,
            homeTeamId: teamA.id,
            awayTeamId: teamB.id,
            homeScore: goalsA,
            awayScore: goalsB,
            minute: 90,
            startTime: matchTime,
            isLiveHighlight: false
          });
        }
      }

      // Insert Matches in chunks
      for (let i = 0; i < matchesToInsert.length; i += 100) {
        await prisma.match.createMany({ data: matchesToInsert.slice(i, i + 100) });
      }

      // Compute & Insert Standings
      const sortedStandings = teamsArr.sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));
      
      const standingsToInsert = sortedStandings.map((st, idx) => ({
        id: crypto.randomUUID(),
        position: idx + 1,
        teamId: st.id,
        seasonId: dbSeason.id,
        played: st.played,
        won: st.won,
        drawn: st.drawn,
        lost: st.lost,
        goalsFor: st.goalsFor,
        goalsAgainst: st.goalsAgainst,
        points: st.points
      }));

      await prisma.standing.createMany({ data: standingsToInsert });
    }
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
