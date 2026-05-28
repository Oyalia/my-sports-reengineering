
const fs = require('fs');
const teams = [
  { id: '133604', name: 'Arsenal' },
  { id: '133739', name: 'Real Madrid' },
  { id: '133613', name: 'Manchester City' },
  { id: '133738', name: 'Barcelona' },
  { id: '134860', name: 'Los Angeles Lakers' }
];

function mapPos(pos) {
  if (!pos) return 'UNKNOWN';
  pos = pos.toLowerCase();
  if (pos.includes('goal')) return 'GOALKEEPER';
  if (pos.includes('back') || pos.includes('defender')) return 'DEFENDER';
  if (pos.includes('midfield')) return 'MIDFIELDER';
  if (pos.includes('forward') || pos.includes('wing') || pos.includes('striker')) return 'FORWARD';
  if (pos.includes('guard')) return 'MIDFIELDER'; // BBall mapping approximation
  if (pos.includes('center')) return 'FORWARD';
  return 'UNKNOWN';
}

async function main() {
  const result = [];
  for (const t of teams) {
    try {
      const res = await fetch('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=' + t.id);
      const data = await res.json();
      if (data.player) {
        const players = data.player
          .filter(p => (p.strCutout || p.strThumb) && !p.strPosition?.toLowerCase().includes('manager'))
          .slice(0, 20)
          .map(p => ({
            name: p.strPlayer,
            position: mapPos(p.strPosition),
            image: p.strCutout || p.strThumb
          }));
        result.push({ team: t.name, players });
      }
    } catch(e) {}
  }
  fs.writeFileSync('prisma/static-data.json', JSON.stringify(result, null, 2));
}
main();

