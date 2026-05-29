const cheerio = require('cheerio');
fetch('https://www.espn.com/soccer/team/squad/_/id/359/arsenal').then(r=>r.text()).then(t=> {
  const $ = cheerio.load(t);
  const players = [];
  $('.Table__TR').each((i, el) => {
    const name = $(el).find('.inline').text();
    const photo = $(el).find('img.Image').attr('src');
    if (name) players.push({ name, photo });
  });
  console.log(players.slice(0, 5));
})
