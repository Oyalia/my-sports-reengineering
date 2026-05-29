"use client";

import { Header } from "@/components/layout/Header";
import { LiveTicker } from "@/components/news/LiveTicker";
import { NewsFeed } from "@/components/news/NewsFeed";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <LiveTicker />
      <main className="flex-1 bg-background">
        <div className="max-w-screen-2xl mx-auto px-4 py-6">
          <NewsFeed />
        </div>
      </main>
      <Footer />
    </div>
  );
}
