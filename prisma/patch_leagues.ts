import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL
    ? new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL }))
    : undefined,
});

const LEAGUE_DATA: Record<string, { country: string, emoji: string }> = {
  // Football
  "Premier League": { country: "Англія", emoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  "La Liga": { country: "Іспанія", emoji: "🇪🇸" },
  "Serie A": { country: "Італія", emoji: "🇮🇹" },
  "Bundesliga": { country: "Німеччина", emoji: "🇩🇪" },
  "Ligue 1": { country: "Франція", emoji: "🇫🇷" },
  "Eredivisie": { country: "Нідерланди", emoji: "🇳🇱" },
  "Primeira Liga": { country: "Португалія", emoji: "🇵🇹" },
  "MLS": { country: "США", emoji: "🇺🇸" },
  "Brasileirao": { country: "Бразилія", emoji: "🇧🇷" },
  "Liga Profesional": { country: "Аргентина", emoji: "🇦🇷" },
  "Scottish Premiership": { country: "Шотландія", emoji: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  "Turkish Super Lig": { country: "Туреччина", emoji: "🇹🇷" },
  "Belgian Pro League": { country: "Бельгія", emoji: "🇧🇪" },
  "Swiss Super League": { country: "Швейцарія", emoji: "🇨🇭" },
  "Austrian Bundesliga": { country: "Австрія", emoji: "🇦🇹" },
  "Danish Superliga": { country: "Данія", emoji: "🇩🇰" },
  "Swedish Allsvenskan": { country: "Швеція", emoji: "🇸🇪" },
  "Norwegian Eliteserien": { country: "Норвегія", emoji: "🇳🇴" },
  "J1 League": { country: "Японія", emoji: "🇯🇵" },
  "K League 1": { country: "Південна Корея", emoji: "🇰🇷" },

  // Basketball
  "NBA": { country: "США", emoji: "🇺🇸" },
  "EuroLeague": { country: "Європа", emoji: "🇪🇺" },
  "Liga ACB": { country: "Іспанія", emoji: "🇪🇸" },
  "LNB Pro A": { country: "Франція", emoji: "🇫🇷" },
  "BBL": { country: "Німеччина", emoji: "🇩🇪" },
  "Lega Basket Serie A": { country: "Італія", emoji: "🇮🇹" },
  "BSL": { country: "Туреччина", emoji: "🇹🇷" },
  "A1 Ethniki": { country: "Греція", emoji: "🇬🇷" },
  "NBL Australia": { country: "Австралія", emoji: "🇦🇺" },
  "CBA": { country: "Китай", emoji: "🇨🇳" },
  "B.League": { country: "Японія", emoji: "🇯🇵" },
  "KBL": { country: "Південна Корея", emoji: "🇰🇷" },
  "PBA": { country: "Філіппіни", emoji: "🇵🇭" },
  "NBB Brazil": { country: "Бразилія", emoji: "🇧🇷" },
  "Liga Nacional": { country: "Аргентина", emoji: "🇦🇷" },
  "BSN": { country: "Пуерто-Рико", emoji: "🇵🇷" },
  "Basketligaen": { country: "Данія", emoji: "🇩🇰" },
  "Basket League": { country: "Греція", emoji: "🇬🇷" },
  "Korisliiga": { country: "Фінляндія", emoji: "🇫🇮" },
  "Basketball Champions League": { country: "Європа", emoji: "🇪🇺" },

  // Hockey
  "NHL": { country: "США/Канада", emoji: "🇺🇸" },
  "AHL": { country: "США/Канада", emoji: "🇺🇸" },
  "SHL": { country: "Швеція", emoji: "🇸🇪" },
  "Liiga": { country: "Фінляндія", emoji: "🇫🇮" },
  "NL": { country: "Швейцарія", emoji: "🇨🇭" },
  "DEL": { country: "Німеччина", emoji: "🇩🇪" },
  "Extraliga Czech": { country: "Чехія", emoji: "🇨🇿" },
  "Extraliga Slovak": { country: "Словаччина", emoji: "🇸🇰" },
  "ICE Hockey League": { country: "Австрія", emoji: "🇦🇹" },
  "HockeyAllsvenskan": { country: "Швеція", emoji: "🇸🇪" },
  "Mestis": { country: "Фінляндія", emoji: "🇫🇮" },
  "Ligue Magnus": { country: "Франція", emoji: "🇫🇷" },
  "Metal Ligaen": { country: "Данія", emoji: "🇩🇰" },
  "Elite Ice Hockey League": { country: "Велика Британія", emoji: "🇬🇧" },
  "Asia League": { country: "Азія", emoji: "🌏" },
  "Fjordkraft-ligaen": { country: "Норвегія", emoji: "🇳🇴" },
  "Polska Hokej Liga": { country: "Польща", emoji: "🇵🇱" },
  "Bet-at-home Ice Hockey League": { country: "Австрія", emoji: "🇦🇹" },
  "Alps Hockey League": { country: "Європа", emoji: "🇪🇺" },
  "ICEHL": { country: "Австрія", emoji: "🇦🇹" },

  // Tennis
  "ATP Masters 1000": { country: "Міжнародний", emoji: "🌍" },
  "Grand Slam": { country: "Міжнародний", emoji: "🌍" },
};

async function main() {
  const leagues = await prisma.league.findMany();
  for (const league of leagues) {
    const data = LEAGUE_DATA[league.name] || { country: "Міжнародна", emoji: "🌍" };
    await prisma.league.update({
      where: { id: league.id },
      data: {
        country: data.country,
        countryCode: data.emoji,
      }
    });
  }
  console.log("✅ Leagues patched successfully.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
