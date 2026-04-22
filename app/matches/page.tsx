import { Header } from "@/components/layout/Header";
import { SportsNav } from "@/components/layout/SportsNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { MatchFeed } from "@/components/matches/MatchFeed";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Live матчі — FlashScore UA",
  description: "Усі live результати та розклад матчів",
};

export default function MatchesPage() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Header */}
      <Header />

      {/* Back to news */}
      <div className="bg-card border-b border-border/50 px-4 py-1.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-[#ee2e24] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Назад до новин
        </Link>
      </div>

      {/* Sports navigation */}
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
