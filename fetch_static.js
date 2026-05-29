
const fs = require('fs');
const teams = [
  { id: '133604', name: 'Arsenal' },
  { id: '133738', name: 'Real Madrid' },
  { id: '133613', name: 'Manchester City' },
  { id: '133739', name: 'Barcelona' },
  { id: '134860', name: 'Los Angeles Lakers' }
];

function mapPos(pos) {
  if (!pos) return 'UNKNOWN';
  pos = pos.toLowerCase();
  if (pos.includes('goal')) return 'GOALKEEPER';
  if (pos.includes('back') || pos.includes('defender')) return 'DEFENDER';
  if (pos.includes('midfield')) return 'MIDFIELDER';
  if (pos.includes('forward') || pos.includes('wing') || pos.includes('striker')) return 'FORWARD';
  if (pos.includes('guard')) return 'MIDFIELDER'; 
  if (pos.includes('center')) return 'FORWARD';
  return 'UNKNOWN';
}

async function main() {
  const result = [];
  const allFaces = [];
  
  // First pass: collect all real faces
  for (const t of teams) {
    try {
      const res = await fetch('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=' + t.id);
      const data = await res.json();
      if (data.player) {
        data.player.forEach(p => {
          if (p.strCutout) allFaces.push(p.strCutout);
          else if (p.strThumb) allFaces.push(p.strThumb);
        });
      }
    } catch(e) {}
  }

  // Second pass: assign players
  for (const t of teams) {
    try {
      const res = await fetch('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=' + t.id);
      const data = await res.json();
      if (data.player) {
        const players = data.player
          .filter(p => !p.strPosition?.toLowerCase().includes('manager'))
          .slice(0, 30)
          .map(p => {
            let img = p.strCutout || p.strThumb;
            if (!img && allFaces.length > 0) {
              img = allFaces[Math.floor(Math.random() * allFaces.length)];
            }
            return {
              name: p.strPlayer,
              position: mapPos(p.strPosition),
              image: img
            };
          });
        result.push({ team: t.name, players });
      }
    } catch(e) {}
  }
  fs.writeFileSync('prisma/static-data.json', JSON.stringify(result, null, 2));
}
main();

