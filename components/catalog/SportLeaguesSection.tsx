"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronRight as Arrow, Globe2 } from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";

const SPORTS = [
  { key: "ALL",        label: "Всі",        icon: <Globe2 className="w-4 h-4" /> },
  { key: "FOOTBALL",   label: "Футбол",     icon: <SportIcon sportType="FOOTBALL" className="w-4 h-4" /> },
  { key: "BASKETBALL", label: "Баскетбол",  icon: <SportIcon sportType="BASKETBALL" className="w-4 h-4" /> },
  { key: "TENNIS",     label: "Теніс",      icon: <SportIcon sportType="TENNIS" className="w-4 h-4" /> },
  { key: "HOCKEY",     label: "Хокей",      icon: <SportIcon sportType="HOCKEY" className="w-4 h-4" /> },
  { key: "FORMULA1",   label: "Формула 1",  icon: <SportIcon sportType="FORMULA1" className="w-4 h-4" /> },
];

interface League {
  id: string;
  name: string;
  country: string;
  logo?: string | null;
  sportType: string;
  isPinned: boolean;
  _count?: { teams: number; matches: number };
  slug?: string | null;
}

export function SportLeaguesSection({ leagues }: { leagues: League[] }) {
  const [active, setActive] = useState("ALL");
  const scrollRef = useRef<HTMLDivElement>(null);

  const filtered = active === "ALL" ? leagues : leagues.filter((l) => l.sportType === active);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -340 : 340, behavior: "smooth" });
  };

  return (
    <section className="space-y-6">
      {/* Sport tab pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {SPORTS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActive(s.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border ${
              active === s.key
                ? "bg-[#ee2e24] border-[#ee2e24] text-white shadow-[0_0_20px_rgba(238,46,36,0.35)]"
                : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white hover:border-white/20"
            }`}
          >
            <span className="flex items-center">{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* Carousel */}
      <div className="relative group">
        {/* Left button */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10
            w-9 h-9 rounded-full bg-[#001e28] border border-white/15 flex items-center
            justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity
            hover:border-[#ee2e24]/50 hover:bg-[#ee2e24]/10 shadow-xl"
          aria-label="Прокрутити вліво"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Cards row */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-3 scrollbar-none scroll-smooth"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center w-full py-12 text-white/30 text-sm">
              Ліг не знайдено
            </div>
          ) : (
            filtered.map((league) => (
              <LeagueCard key={league.id} league={league} />
            ))
          )}
        </div>

        {/* Right button */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10
            w-9 h-9 rounded-full bg-[#001e28] border border-white/15 flex items-center
            justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity
            hover:border-[#ee2e24]/50 hover:bg-[#ee2e24]/10 shadow-xl"
          aria-label="Прокрутити вправо"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* View all link */}
      <div className="flex justify-end">
        <Link
          href="/catalog/leagues"
          className="inline-flex items-center gap-1 text-sm text-[#ee2e24] hover:text-[#ff5549] transition-colors no-underline font-semibold"
        >
          Всі ліги <Arrow className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

function LeagueCard({ league }: { league: League }) {
  return (
    <Link
      href={`/catalog/leagues/${league.slug || league.id}`}
      className="no-underline flex-shrink-0"
      style={{ scrollSnapAlign: "start", width: "220px" }}
    >
      <div className="h-full glass-card p-5 flex flex-col gap-4 hover:border-[#ee2e24]/30 transition-all duration-300 hover:-translate-y-1">
        {/* Logo */}
        <div className="flex items-start justify-between">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl overflow-hidden">
            {league.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={league.logo} alt={league.name} className="w-10 h-10 object-contain" />
            ) : (
              <span className="text-white/60"><SportIcon sportType={league.sportType} className="w-6 h-6" /></span>
            )}
          </div>
          {league.isPinned && (
            <span className="text-[10px] font-bold text-[#ee2e24] uppercase tracking-widest border border-[#ee2e24]/30 rounded px-1.5 py-0.5">
              ТОП
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1">
          <h3 className="text-white font-bold text-sm leading-snug">{league.name}</h3>
          <p className="text-white/40 text-xs mt-0.5">{league.country}</p>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          {league._count ? (
            <span className="text-xs text-white/30">{league._count.teams} команд</span>
          ) : <span />}
          <ChevronRight className="h-3.5 w-3.5 text-white/20" />
        </div>
      </div>
    </Link>
  );
}
