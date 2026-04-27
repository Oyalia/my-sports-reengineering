import { Header } from "@/components/layout/Header";
import { SportsNav } from "@/components/layout/SportsNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { MatchFeed } from "@/components/matches/MatchFeed";
import { LiveTicker } from "@/components/news/LiveTicker";

export const metadata = {
  title: "Live матчі — FlashScore UA",
  description: "Усі live результати та розклад матчів",
};

export default function MatchesPage() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Header */}
      <Header />

      {/* Live scores ticker */}
      <LiveTicker />

      {/* News ↔ Matches switcher + Sport tabs */}
      <SportsNav showPageSwitcher={true} />

      {/* Sport-specific tabs row */}
      <SportsNav />

      {/* Main content: sidebar + match feed */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex flex-col flex-1 overflow-hidden bg-background">
          <MatchFeed />
        </main>
      </div>
    </div>
  );
}
