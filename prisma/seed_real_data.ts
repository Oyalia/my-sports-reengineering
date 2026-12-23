
import { PrismaClient, MatchStatus, SportType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL }))
    : undefined,
});

async function main() {
  const realSportsPath = path.join(__dirname, 'real_sports_data.json');
  if (!fs.existsSync(realSportsPath)) {
    console.log('No real_sports_data.json found');
    return;
  }
  
  const data = JSON.parse(fs.readFileSync(realSportsPath, 'utf8'));
  
  for (const leagueData of data) {
    const league = await prisma.league.findFirst({ where: { name: leagueData.name } });
    if (!league) continue;
    console.log('Processing', league.name);
    
    for (const seasonData of leagueData.seasons) {
      const formattedName = seasonData.name.replace(/20(\d{2})$/, '$1'); // 2020/2021 -> 2020/21
      const dbSeason = await prisma.season.findFirst({ where: { leagueId: league.id, name: formattedName } });
      if (!dbSeason) {
        console.log('Skipping missing season', formattedName);
        continue;
      }
      
      console.log('  Season', seasonData.name);
      
      // We keep the old standings so the league stays full, we just update or push the real ones!
      
      // Map teams
      const teamMap = new Map();
      
      for (const st of seasonData.standings) {
        let team = await prisma.team.findFirst({ where: { name: st.strTeam, leagues: { some: { id: league.id } } } });
        if (!team) {
           // check just name
           team = await prisma.team.findFirst({ where: { name: st.strTeam } });
        }
        if (!team) {
          team = await prisma.team.create({
            data: {
              id: crypto.randomUUID(),
              name: st.strTeam,
              shortName: st.strTeam.substring(0, 3).toUpperCase(),
              slug: st.strTeam.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.random().toString(36).substring(2,6),
              logo: st.strBadge,
              country: 'International',
              city: st.strTeam,
              leagues: { connect: { id: league.id } }
            }
          });
        }
        teamMap.set(st.strTeam, team.id);
        
        const pos = parseInt(st.intRank) || 0;
        await prisma.standing.deleteMany({ where: { seasonId: dbSeason.id, position: pos } });
        await prisma.standing.deleteMany({ where: { seasonId: dbSeason.id, teamId: team.id } });
        
        await prisma.standing.create({
          data: {
            position: pos,
            teamId: team.id,
            seasonId: dbSeason.id,
            played: parseInt(st.intPlayed) || 0,
            won: parseInt(st.intWin) || 0,
            drawn: parseInt(st.intDraw) || 0,
            lost: parseInt(st.intLoss) || 0,
            goalsFor: parseInt(st.intGoalsFor) || 0,
            goalsAgainst: parseInt(st.intGoalsAgainst) || 0,
            points: parseInt(st.intPoints) || 0
          }
        });
      }
      
      const matchesBatch = [];
      for (const m of seasonData.matches) {
        const hId = teamMap.get(m.strHomeTeam);
        const aId = teamMap.get(m.strAwayTeam);
        if (!hId || !aId) continue;
        
        matchesBatch.push({
          id: crypto.randomUUID(),
          sportType: SportType.FOOTBALL,
          status: m.strStatus === 'FT' ? MatchStatus.FINISHED : MatchStatus.SCHEDULED,
          leagueId: league.id,
          seasonId: dbSeason.id,
          homeTeamId: hId,
          awayTeamId: aId,
          homeScore: parseInt(m.intHomeScore) || 0,
          awayScore: parseInt(m.intAwayScore) || 0,
          minute: 90,
          startTime: m.strTimestamp ? new Date(m.strTimestamp) : new Date(),
          isLiveHighlight: false
        });
      }
      if (matchesBatch.length > 0) {
        await prisma.match.createMany({ data: matchesBatch, skipDuplicates: true });
      }
    }
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());

