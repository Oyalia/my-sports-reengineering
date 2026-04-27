"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { newsArticles, type SportCategory } from "@/lib/news-data";
import { HeroArticle, NewsCard, NewsListItem } from "./NewsCard";
import { TrendingUp, FileText, Award, Activity, Crosshair, Zap, Repeat, DollarSign, Star, Flag, Send, Twitter, Youtube, Instagram, Search } from "lucide-react";

export function NewsFeed() {
  const [activeCategory, setActiveCategory] = useState<SportCategory>("all");

  // Category tabs
  const categories: { id: SportCategory; icon: any; label: string }[] = [
    { id: "all",        icon: FileText, label: "Усі" },
    { id: "football",  icon: Award, label: "Футбол" },
    { id: "basketball",icon: Activity, label: "Баскетбол" },
    { id: "tennis",    icon: Crosshair, label: "Теніс" },
    { id: "hockey",    icon: Activity, label: "Хокей" },
    { id: "formula1",  icon: Zap, label: "Формула 1" },
    { id: "transfers", icon: Repeat, label: "Трансфери" },
  ];

  // Hot topics
  const hotTopics = [
    { label: "Ель-класіко 2:2",  icon: Zap, searches: "142k" },
    { label: "Мбаппе → Реал",     icon: DollarSign, searches: "89k" },
    { label: "ЛЧ фінал",   icon: Star, searches: "76k" },
    { label: "Шахтар – Динамо",      icon: Flag, searches: "67k" },
    { label: "Торонто у фіналі",    icon: Activity, searches: "53k" },
    { label: "Синнер РГ",     icon: Crosshair, searches: "41k" },
    { label: "Ферстаппен Монако", icon: Zap, searches: "38k" },
  ];

  // Live scores sidebar
  const liveScores = [
    { home: "Реал Мадрид", away: "Барселона",  score: "2:2", min: "78'", icon: Flag, hot: true  },
    { home: "Ман Сіті",     away: "Бернлі",      score: "1:0", min: "56'", icon: Flag, hot: false },
    { home: "Шахтар",    away: "Динамо",  score: "1:1", min: "67'", icon: Flag, hot: false },
    { home: "БВБ",         away: "РБ Лейпциг",    score: "2:1", min: "45'", icon: Flag, hot: false },
    { home: "Інтер",       away: "Ман Сіті", score: "0:0", min: "34'", icon: Star, hot: false },
  ];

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
                  : "bg-card text-muted-foreground border border-border hover:border-[#ee2e24]/50 hover:text-foreground"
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
          <div className="bg-card rounded-xl border border-border/50">
            <div className="px-4 py-3 border-b border-border/50">
              <h2 className="text-sm font-bold text-foreground">Останні новини</h2>
            </div>
            {listItems.map((a) => <NewsListItem key={a.id} article={a} />)}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Немає новин у цій категорії</p>
          </div>
        )}
      </div>

      {/* ── SIDEBAR ────────────────────────────────────── */}
      <aside className="hidden xl:flex flex-col w-72 shrink-0 gap-5">

        {/* Hot Topics */}
        <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/30">
            <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
            <h2 className="text-sm font-bold text-foreground">Гарячі теми</h2>
          </div>
          <div className="divide-y divide-border/40">
            {hotTopics.map((topic, i) => (
              <div
                key={topic.label}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors group"
              >
                <span className="text-muted-foreground text-xs font-bold w-5 shrink-0">{i + 1}</span>
                <topic.icon className="h-4 w-4 text-foreground/50" />
                <span className="text-sm font-medium text-foreground group-hover:text-[#ee2e24] transition-colors flex-1">
                  {topic.label}
                </span>
                <span className="text-xs text-muted-foreground">{topic.searches}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Scores widget */}
        <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/30">
            <span className="w-2 h-2 rounded-full bg-[#ee2e24] animate-pulse" />
            <h2 className="text-sm font-bold text-foreground">Live результати</h2>
            <a href="/matches" className="ml-auto text-[11px] text-[#ee2e24] hover:underline font-semibold">
              Усі
            </a>
          </div>
          <div>
            {liveScores.map((m, i) => (
              <div
                key={i}
                className="px-4 py-2.5 border-b border-border/40 last:border-0 hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <m.icon className="h-3 w-3 text-muted-foreground" />
                  <span className={cn("text-xs font-bold", m.hot ? "text-[#ee2e24]" : "text-foreground")}>
                    {m.score}
                  </span>
                  <span className="text-[10px] text-[#ee2e24] font-bold">{m.min}</span>
                </div>
                <div className="space-y-0.5">
                  <div className="text-[12px] font-medium text-foreground">{m.home}</div>
                  <div className="text-[12px] font-medium text-foreground">{m.away}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Follow us */}
        <div className="bg-gradient-to-br from-[#001e28] to-[#003a50] rounded-xl p-4 text-white">
          <h3 className="font-bold text-sm mb-1">Слідкуйте за нами</h3>
          <p className="text-white/60 text-xs mb-3">Будьте в курсі усіх спортивних подій</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Telegram",  icon: Send, color: "bg-blue-500" },
              { name: "Twitter",   icon: Twitter, color: "bg-sky-500"  },
              { name: "YouTube",   icon: Youtube, color: "bg-red-600"  },
              { name: "Instagram", icon: Instagram, color: "bg-pink-600" },
            ].map((s) => (
              <button
                key={s.name}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-80",
                  s.color
                )}
              >
                <s.icon className="h-3.5 w-3.5" /> {s.name}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
