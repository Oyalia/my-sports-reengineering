import { Header } from "@/components/layout/Header";
import { LiveTicker } from "@/components/news/LiveTicker";
import { NewsFeed } from "@/components/news/NewsFeed";
import "@/app/catalog/catalog.css";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  // Fetch recent/live matches from the database
  const recentMatches = await prisma.match.findMany({
    where: { status: { in: ["LIVE", "FINISHED", "SCHEDULED"] } },
    orderBy: { startTime: "desc" },
    take: 10,
    include: {
      homeTeam: true,
      awayTeam: true,
      league: true,
    }
  });

  const formattedMatches = recentMatches.map(m => ({
    id: m.id,
    home: m.homeTeam.shortName || m.homeTeam.name,
    away: m.awayTeam.shortName || m.awayTeam.name,
    score: m.status === "SCHEDULED" ? "vs" : `${m.homeScore || 0}:${m.awayScore || 0}`,
    minute: m.status === "LIVE" ? `${m.minute || 45}'` : m.status === "FINISHED" ? "FT" : new Date(m.startTime).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }),
    league: m.league.name,
    isHot: m.status === "LIVE" || m.league.name.includes("Premier") || m.league.name.includes("Champions"),
  }));

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />
      <LiveTicker matches={formattedMatches} />

      {/* Decorative stripes matching catalog */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      <main className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <NewsFeed liveMatches={formattedMatches} />
      </main>
    </div>
  );
}
