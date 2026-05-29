
const fs = require('fs');
const { faker } = require('@faker-js/faker');

async function main() {
  // Fetch obscure faces
  const obscureTeamIds = ['133614', '133619', '133626', '133632', '133636']; // Lower league English teams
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
  
  console.log('Got', obscureFaces.length, 'obscure faces');

  const data = JSON.parse(fs.readFileSync('prisma/static-data.json'));
  
  // Revert back to original 10 players by filtering out fake ones we added earlier?
  // Wait, the fake ones had random faces. But the REAL ones match the team's true players!
  // I will just re-run fetch_static.js to reset it to 10!
}
main();

