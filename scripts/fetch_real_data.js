
const fs = require('fs');

const LEAGUES = [
  { id: '4328', name: 'Premier League', sport: 'FOOTBALL' },
  { id: '4335', name: 'La Liga', sport: 'FOOTBALL' }
];

const SEASONS = ['2020-2021', '2021-2022', '2022-2023', '2023-2024', '2024-2025', '2025-2026'];
const MAX_MATCHES_PER_SEASON = 100;

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function fetchJSON(url) {
  try {
    const res = await fetch(url);
    const json = await res.json();
    return json;
  } catch (e) {
    console.error('Error fetching', url, e.message);
    return null;
  }
}

async function main() {
  const result = [];
  
  for (const league of LEAGUES) {
    console.log('Fetching', league.name);
    const leagueData = { ...league, seasons: [] };
    
    for (const season of SEASONS) {
      console.log('  Season', season);
      await sleep(1000); // Respect API limits
      
      const tableData = await fetchJSON('https://www.thesportsdb.com/api/v1/json/3/lookuptable.php?l=' + league.id + '&s=' + season);
      const standings = tableData?.table || [];
      
      await sleep(1000);
      const eventsData = await fetchJSON('https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=' + league.id + '&s=' + season);
      const matches = (eventsData?.events || []).slice(0, MAX_MATCHES_PER_SEASON);
      
      leagueData.seasons.push({ name: season.replace('-', '/'), standings, matches });
    }
    result.push(leagueData);
  }
  
  fs.writeFileSync('prisma/real_sports_data.json', JSON.stringify(result, null, 2));
  console.log('Done!');
}
main();

