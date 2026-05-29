
const fs = require('fs');
const { faker } = require('@faker-js/faker');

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
  const obscureTeamIds = ['133614', '133619', '133626', '133632', '133636', '133602']; // Aston Villa, Norwich, etc
  const obscureFaces = [];
  
  for (const id of obscureTeamIds) {
    try {
      const res = await fetch('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=' + id);
      const data = await res.json();
      if (data.player) {
        data.player.forEach(p => {
          if (p.strCutout) obscureFaces.push(p.strCutout);
          else if (p.strThumb) obscureFaces.push(p.strThumb);
        });
      }
    } catch(e) {}
  }

  const result = [];
  for (const t of teams) {
    try {
      const res = await fetch('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=' + t.id);
      const data = await res.json();
      if (data.player) {
        const players = data.player
          .filter(p => (p.strCutout || p.strThumb) && !p.strPosition?.toLowerCase().includes('manager'))
          .slice(0, 30)
          .map(p => ({
            name: p.strPlayer,
            position: mapPos(p.strPosition),
            image: p.strCutout || p.strThumb
          }));
          
        // Fill up to 25 players using obscure faces
        let faceIndex = 0;
        while (players.length < 25) {
          const isGK = players.filter(p => p.position === 'GOALKEEPER').length < 3;
          const isDEF = players.filter(p => p.position === 'DEFENDER').length < 7;
          const isMID = players.filter(p => p.position === 'MIDFIELDER').length < 9;
          
          let pos = 'FORWARD';
          if (isGK) pos = 'GOALKEEPER';
          else if (isDEF) pos = 'DEFENDER';
          else if (isMID) pos = 'MIDFIELDER';
          
          const face = obscureFaces[faceIndex % obscureFaces.length];
          faceIndex++;
          
          players.push({
            name: faker.person.fullName({ sex: 'male' }),
            position: pos,
            image: face
          });
        }
        
        result.push({ team: t.name, players });
      }
    } catch(e) {}
  }
  fs.writeFileSync('prisma/static-data.json', JSON.stringify(result, null, 2));
}
main();

