"use client";

import { useState, type ComponentType } from "react";
import { cn } from "@/lib/utils";
import { newsArticles, type SportCategory } from "@/lib/news-data";
import Link from "next/link";
import { HeroArticle, NewsCard, NewsListItem } from "./NewsCard";
import { TrendingUp, FileText, Award, Activity, Crosshair, Zap, Repeat, Star, Flag, Send, Twitter, Youtube, Instagram, Search, ChevronRight } from "lucide-react";

export interface NewsFeedMatch {
  id: string;
  home: string;
  away: string;
  score: string;
  minute: string;
  league: string;
  isHot: boolean;
}

export function NewsFeed({ liveMatches = [] }: { liveMatches?: NewsFeedMatch[] }) {
  const [activeCategory, setActiveCategory] = useState<SportCategory>("all");

  // Category tabs
  const categories: { id: SportCategory; icon: ComponentType<{ className?: string }>; label: string }[] = [
    { id: "all",        icon: FileText, label: "Усі" },
    { id: "football",  icon: Award, label: "Футбол" },
    { id: "basketball",icon: Activity, label: "Баскетбол" },
    { id: "tennis",    icon: Crosshair, label: "Теніс" },
    { id: "hockey",    icon: Activity, label: "Хокей" },
    { id: "transfers", icon: Repeat, label: "Трансфери" },
  ];

  // Dynamic hot topics based on actual news articles views
  const dynamicHotTopics = [...newsArticles]
    .sort((a, b) => b.views - a.views)
    .slice(0, 7)
    .map(a => ({
      label: a.title,
      searches: (a.views / 1000).toFixed(1) + "k",
      icon: a.category === "football" ? Award : a.category === "basketball" ? Activity : a.category === "tennis" ? Crosshair : Zap
    }));

  // Live scores sidebar fallback
  const defaultLiveScores = [
    { home: "Реал Мадрид", away: "Барселона",  score: "2:2", min: "78'", icon: Flag, hot: true  },
    { home: "Ман Сіті",     away: "Бернлі",      score: "1:0", min: "56'", icon: Flag, hot: false },
    { home: "Шахтар",    away: "Динамо",  score: "1:1", min: "67'", icon: Flag, hot: false },
    { home: "БВБ",         away: "РБ Лейпциг",    score: "2:1", min: "45'", icon: Flag, hot: false },
    { home: "Інтер",       away: "Ман Сіті", score: "0:0", min: "34'", icon: Star, hot: false },
  ];

  const liveScores = liveMatches.length > 0 
    ? liveMatches.slice(0, 5).map(m => ({
        home: m.home,
        away: m.away,
        score: m.score,
        min: m.minute,
        icon: m.league.includes("Champions") ? Star : Flag,
        hot: m.isHot
      }))
    : defaultLiveScores;

  const featured = newsArticles.find((a) => a.isFeatured)!;
  const filtered =
    activeCategory === "all"
      ? newsArticles.filter((a) => !a.isFeatured)
      : newsArticles.filter((a) => a.category === activeCategory && !a.isFeatured);

  const topGrid  = filtered.slice(0, 3);
  const secondary = filtered.slice(3, 6);
  const listItems = filtered.slice(6);

  return (
    <div className="flex gap-6">
      {/* ── MAIN COLUMN ───────────────────────────────── */}
      <div className="flex-1 min-w-0 space-y-6">

        {/* Category Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              id={`news-cat-${cat.id}`}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200",
                activeCategory === cat.id
                  ? "bg-[#ee2e24] text-white shadow-lg shadow-[#ee2e24]/30"
                  : "glass-card text-white/60 hover:border-[#ee2e24]/50 hover:text-white"
              )}
            >
              <cat.icon className="h-4 w-4" />
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Hero article */}
        {(activeCategory === "all" || activeCategory === featured.category) && (
          <HeroArticle article={featured} />
        )}

        {/* Top 3 grid */}
        {topGrid.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topGrid.map((a) => <NewsCard key={a.id} article={a} size="md" />)}
          </div>
        )}

        {/* More news divider + secondary grid */}
        {secondary.length > 0 && (
          <>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2">
                Більше новин
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {secondary.map((a) => <NewsCard key={a.id} article={a} size="sm" />)}
            </div>
          </>
        )}

        {/* Latest news list */}
        {listItems.length > 0 && (
          <div className="glass-card rounded-xl">
            <div className="px-4 py-3 border-b border-white/10">
              <h2 className="text-sm font-bold text-white">Останні новини</h2>
            </div>
            {listItems.map((a) => <NewsListItem key={a.id} article={a} />)}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center glass-card rounded-xl mt-4">
            <Search className="h-12 w-12 text-white/30 mb-4" />
            <p className="text-white/60">Немає новин у цій категорії</p>
          </div>
        )}
      </div>

      {/* ── SIDEBAR ────────────────────────────────────── */}
      <aside className="hidden xl:flex flex-col w-72 shrink-0 gap-5">

        {/* Hot Topics */}
        <div className="glass-card rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
          <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-white/5 to-transparent border-b border-white/5">
            <div className="w-8 h-8 rounded-full bg-[#ee2e24]/20 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
            </div>
            <h2 className="text-base font-black text-white tracking-wide uppercase">Гарячі теми</h2>
          </div>
          <div className="p-3 space-y-1">
            {dynamicHotTopics.map((topic, i) => (
              <div
                key={topic.label}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-all duration-300 group"
              >
                <div className={cn(
                  "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors",
                  i < 3 ? "bg-[#ee2e24] text-white shadow-lg shadow-[#ee2e24]/20" : "bg-white/5 text-white/40"
                )}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-white/90 group-hover:text-white truncate transition-colors">
                    {topic.label}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <topic.icon className="h-3 w-3 text-white/30" />
                    <span className="text-[10px] font-medium text-white/40">{topic.searches} запитів</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-[#ee2e24] transition-colors group-hover:translate-x-1" />
              </div>
            ))}
          </div>
        </div>

        {/* Live Scores widget */}
        <div className="glass-card rounded-2xl overflow-hidden border border-white/5 shadow-2xl relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#ee2e24]/10 blur-3xl rounded-full pointer-events-none" />
          <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-white/5 to-transparent border-b border-white/5 relative z-10">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-[#ee2e24]/10">
              <span className="absolute w-2.5 h-2.5 rounded-full bg-[#ee2e24] animate-ping opacity-75" />
              <span className="relative w-2 h-2 rounded-full bg-[#ee2e24]" />
            </div>
            <h2 className="text-base font-black text-white tracking-wide uppercase">Live Матчі</h2>
            <Link href="/matches" className="ml-auto text-[10px] font-bold text-[#ee2e24] hover:text-white bg-[#ee2e24]/10 hover:bg-[#ee2e24] px-2 py-1 rounded-md transition-all uppercase tracking-wider">
              Усі
            </Link>
          </div>
          <div className="p-2 relative z-10 space-y-1">
            {liveScores.map((m, i) => (
              <div
                key={i}
                className="px-4 py-3 rounded-xl hover:bg-white/5 cursor-pointer transition-all duration-300 group border border-transparent hover:border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-white/40 uppercase tracking-wider">
                    <m.icon className="h-3 w-3" />
                    {m.hot ? "Топ Матч" : "Регулярний"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-[#ee2e24] animate-pulse">{m.min}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between pr-4">
                      <span className="text-[13px] font-bold text-white/90">{m.home}</span>
                      <span className={cn("text-[13px] font-black", m.hot ? "text-[#ee2e24]" : "text-white")}>{m.score.split(':')[0]}</span>
                    </div>
                    <div className="flex items-center justify-between pr-4">
                      <span className="text-[13px] font-bold text-white/90">{m.away}</span>
                      <span className={cn("text-[13px] font-black", m.hot ? "text-[#ee2e24]" : "text-white")}>{m.score.split(':')[1]}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Follow us */}
        <div className="glass-card-accent rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-2xl rounded-full pointer-events-none group-hover:bg-white/10 transition-colors" />
          <h3 className="font-black text-lg text-white mb-1 uppercase tracking-wide">Слідкуйте за нами</h3>
          <p className="text-white/60 text-xs mb-5 font-medium">Отримуйте новини першими</p>
          <div className="grid grid-cols-2 gap-3 relative z-10">
            {[
              { name: "Telegram",  icon: Send, color: "bg-[#0088cc] hover:bg-[#0099e6]", shadow: "shadow-[#0088cc]/20" },
              { name: "Twitter",   icon: Twitter, color: "bg-[#1DA1F2] hover:bg-[#1da1f2]/80", shadow: "shadow-[#1DA1F2]/20"  },
              { name: "YouTube",   icon: Youtube, color: "bg-[#FF0000] hover:bg-[#ff0000]/80", shadow: "shadow-[#FF0000]/20"  },
              { name: "Instagram", icon: Instagram, color: "bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-90", shadow: "shadow-[#dc2743]/20" },
            ].map((s) => (
              <button
                key={s.name}
                className={cn(
                  "flex items-center justify-center gap-2 px-2 py-3 rounded-xl text-xs font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg",
                  s.color,
                  s.shadow
                )}
              >
                <s.icon className="h-4 w-4" /> {s.name}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
