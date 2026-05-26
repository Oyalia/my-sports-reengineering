import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, Trophy, Users, ChevronRight } from "lucide-react";
import "./catalog.css";
import { CatalogSidebar } from "@/components/catalog/CatalogSidebar";

export const metadata: Metadata = {
  title: "Каталог — Ліги, Команди, Гравці",
  description: "Переглядайте ліги, команди та гравців у нашій спортивній базі даних",
};

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="catalog-bg min-h-screen">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-50 w-full bg-[#001018]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[57px]">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 group lg:hidden">
                <div className="w-7 h-7 rounded-lg bg-[#ee2e24] flex items-center justify-center transition-transform group-hover:scale-105">
                  <Home className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-white font-black text-base tracking-tight hidden sm:block">
                  MY<span className="text-[#ee2e24]">SPORTS</span>
                </span>
              </Link>

              <ChevronRight className="h-4 w-4 text-white/30 lg:hidden" />

              <nav className="flex items-center gap-1 lg:hidden">
                <Link href="/catalog/leagues" className="filter-btn flex items-center gap-1.5 no-underline">
                  <Trophy className="h-3.5 w-3.5" />
                  Ліги
                </Link>
                <Link href="/catalog/teams" className="filter-btn flex items-center gap-1.5 no-underline">
                  <Users className="h-3.5 w-3.5" />
                  Команди
                </Link>
              </nav>

              {/* Breadcrumb / section title for desktop */}
              <div className="hidden lg:flex items-center gap-2 text-white/50 text-sm">
                <Link href="/" className="hover:text-white transition-colors no-underline text-white/40">Головна</Link>
                <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                <Link href="/catalog" className="hover:text-white transition-colors no-underline">Каталог</Link>
              </div>
            </div>

            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
              <input
                type="text"
                placeholder="Швидкий пошук…"
                className="search-glass pl-9 pr-4 py-2 text-sm w-56"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Two-column layout: sidebar + main */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex gap-0">
        <CatalogSidebar />

        <main className="flex-1 min-w-0 py-8 lg:pl-8">
          {children}
        </main>
      </div>
    </div>
  );
}
