import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { PlayerPosition, SportType } from '@prisma/client';

const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const MAJOR_NATIONS = ["Англія", "Іспанія", "Франція", "Італія", "Німеччина", "Бразилія", "Аргентина", "США", "Канада"];

async function fetchFplPlayers() {
  const res = await fetch("https://raw.githubusercontent.com/vaastav/Fantasy-Premier-League/master/data/2023-24/players_raw.csv");
  const text = await res.text();
  const lines = text.split('\n');
  const players = [];
  
  // Columns: first_name (32), second_name (61), element_type (20 - 1:GK, 2:DEF, 3:MID, 4:FWD)
  const headers = lines[0].split(',');
  const idxFirst = headers.indexOf('first_name');
  const idxSecond = headers.indexOf('second_name');
  const idxPos = headers.indexOf('element_type');
  
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const cols = lines[i].split(',');
    if (cols.length < headers.length) continue;
    
    let pos = PlayerPosition.MIDFIELDER;
    const pType = parseInt(cols[idxPos]);
    if (pType === 1) pos = PlayerPosition.GOALKEEPER;
    else if (pType === 2) pos = PlayerPosition.DEFENDER;
    else if (pType === 3) pos = PlayerPosition.MIDFIELDER;
    else if (pType === 4) pos = PlayerPosition.FORWARD;
    
    players.push({
      name: `${cols[idxFirst]} ${cols[idxSecond]}`.trim(),
      position: pos,
    });
  }
  return players;
}

async function fetchNbaPlayers() {
  const res = await fetch("https://raw.githubusercontent.com/bttmly/nba/master/data/players.json");
  const data = await res.json();
  return data.map((p: any) => ({
    name: `${p.firstName} ${p.lastName}`.trim(),
    position: r(0,1) ? PlayerPosition.FORWARD : PlayerPosition.DEFENDER,
  }));
}

// Fallback arrays for Hockey & Tennis since there is no quick reliable JSON URL
const HOCKEY_PLAYERS = [
  "Connor McDavid", "Nathan MacKinnon", "Auston Matthews", "Leon Draisaitl", "David Pastrnak", "Matthew Tkachuk", "Mikko Rantanen", "Cale Makar", "Victor Hedman", "Adam Fox", "Igor Shesterkin", "Andrei Vasilevskiy", "Ilya Sorokin", "Quinn Hughes", "Jack Hughes", "Jason Robertson", "Miro Heiskanen", "Roman Josi", "Sidney Crosby", "Alex Ovechkin", "Evgeni Malkin", "Brad Marchand", "Elias Pettersson", "William Nylander", "Mitchell Marner", "Brayden Point", "Sebastian Aho", "Aleksander Barkov", "Roope Hintz", "Jack Eichel", "Artemi Panarin", "Kirill Kaprizov", "Charlie McAvoy", "Rasmus Dahlin", "Tage Thompson", "Jesper Bratt", "Nico Hischier", "Tim Stutzle", "Brady Tkachuk", "Elias Lindholm", "Filip Forsberg", "Juuse Saros", "Connor Hellebuyck", "Josh Morrissey", "Mark Scheifele", "Kyle Connor", "Mathew Barzal", "Brock Nelson", "Bo Horvat", "Jake Oettinger",
  "John Tavares", "Morgan Rielly", "Steven Stamkos", "Nikita Kucherov", "Victor Hedman", "Mark Stone", "Jonathan Marchessault", "Shea Theodore", "Alex Pietrangelo", "Joe Pavelski", "Roope Hintz", "Jason Robertson", "Joe Pavelski", "Matt Duchene", "Tyler Seguin", "Jamie Benn", "Miro Heiskanen", "Jake Oettinger", "Connor Bedard"
];

const TENNIS_PLAYERS = [
  "Novak Djokovic", "Carlos Alcaraz", "Jannik Sinner", "Daniil Medvedev", "Alexander Zverev", "Stefanos Tsitsipas", "Andrey Rublev", "Holger Rune", "Casper Ruud", "Hubert Hurkacz", "Taylor Fritz", "Tommy Paul", "Ben Shelton", "Frances Tiafoe", "Sebastian Korda", "Felix Auger-Aliassime", "Denis Shapovalov", "Milos Raonic", "Cameron Norrie", "Dan Evans", "Andy Murray", "Jack Draper", "Lorenzo Musetti", "Matteo Berrettini", "Lorenzo Sonego", "Fabio Fognini", "Richard Gasquet", "Gael Monfils", "Adrian Mannarino", "Ugo Humbert", "Arthur Fils", "Jan-Lennard Struff", "Dominik Koepfer", "Yannick Hanfmann", "Daniel Altmaier", "Sebastian Ofner", "Dominic Thiem", "Stan Wawrinka", "Grigor Dimitrov", "Alex de Minaur", "Jordan Thompson", "Alexei Popyrin", "Christopher O'Connell", "Rinky Hijikata", "Aleksandar Vukic", "Max Purcell", "Thanasi Kokkinakis", "Nick Kyrgios", "Borna Coric", "Marin Cilic", "Roberto Bautista Agut", "Alejandro Davidovich Fokina", "Albert Ramos-Vinolas", "Bernabe Zapata Miralles", "Roberto Carballes Baena", "Jaume Munar", "Pedro Cachin", "Tomas Martin Etcheverry", "Sebastian Baez", "Francisco Cerundolo", "Diego Schwartzman", "Nicolas Jarry", "Cristian Garin", "Alejandro Tabilo", "Botic van de Zandschulp", "Tallon Griekspoor", "Tim van Rijthoven", "David Goffin", "Zizou Bergs", "Alexander Bublik", "Emil Ruusuvuori", "Mikael Ymer", "Elias Ymer", "Holger Rune", "Casper Ruud", "Miomir Kecmanovic", "Laslo Djere", "Dusan Lajovic", "Filip Krajinovic", "Marton Fucsovics", "Ilya Ivashka", "Aslan Karatsev", "Roman Safiullin", "Pavel Kotov", "Mackenzie McDonald", "Marcos Giron", "J.J. Wolf", "Michael Mmoh", "Christopher Eubanks", "Maxime Cressy", "John Isner", "Reilly Opelka", "Jenson Brooksby", "Brandon Nakashima", "Alex Michelsen", "Denis Kudla", "Tennys Sandgren", "Steve Johnson", "Sam Querrey", "Jack Sock", "Bradley Klahn", "Mitchell Krueger", "Bjorn Fratangelo", "Ernesto Escobedo", "Stefan Kozlov", "Christian Harrison", "Ryan Harrison", "Donald Young", "Jared Donaldson", "Noah Rubin", "Taylor Harry Fritz"
];

async function main() {
  console.log("Fetching real football players...");
  const footballPool = await fetchFplPlayers();
  console.log(`Fetched ${footballPool.length} football players.`);

  console.log("Fetching real basketball players...");
  const basketballPool = await fetchNbaPlayers();
  console.log(`Fetched ${basketballPool.length} basketball players.`);

  const pools = {
    FOOTBALL: footballPool,
    BASKETBALL: basketballPool,
    HOCKEY: HOCKEY_PLAYERS.map(name => ({ name, position: r(0,3) === 0 ? PlayerPosition.GOALKEEPER : r(0,1) ? PlayerPosition.FORWARD : PlayerPosition.DEFENDER })),
    TENNIS: TENNIS_PLAYERS.map(name => ({ name, position: PlayerPosition.UNKNOWN })),
  };

  const sports = ['FOOTBALL', 'BASKETBALL', 'HOCKEY', 'TENNIS'];

  for (const sport of sports) {
    console.log(`Updating ${sport} teams...`);
    const leagues = await prisma.league.findMany({
      where: { sportType: sport as SportType },
      select: { id: true, country: true }
    });

    for (const league of leagues) {
      const teams = await prisma.team.findMany({
        where: { leagues: { some: { id: league.id } } },
        include: { players: true }
      });

      for (const team of teams) {
        let pool = pools[sport as keyof typeof pools] || [];
        if (pool.length === 0) continue;

        for (const player of team.players) {
          // Skip Inter Milan players that already have real names from Flashscore
          if (team.name === "Inter Milan" && player.image?.includes("flashscore")) continue;
          
          const realData = pool[r(0, pool.length - 1)];
          const nationality = Math.random() < 0.6 ? league.country : MAJOR_NATIONS[r(0, MAJOR_NATIONS.length - 1)];
          
          const slugBase = realData.name.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 30);
          
          await prisma.player.update({
            where: { id: player.id },
            data: {
              name: realData.name,
              slug: `${slugBase}-${r(1000, 9999)}`,
              position: realData.position,
              nationality: nationality,
              bio: `${realData.name} — професійний спортсмен, що виступає за ${team.name}.`,
            }
          });
        }
      }
    }
  }

  console.log("✅ All fake players replaced with real names, positions and nationalities!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
