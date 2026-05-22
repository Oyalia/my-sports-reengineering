import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, Trophy, Users, ChevronRight } from "lucide-react";
import "./catalog.css";

export const metadata: Metadata = {
  title: "Каталог — Ліги, Команди, Гравці",
  description: "Переглядайте ліги, команди та гравців у нашій спортивній базі даних",
};

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navLinks = [
    { href: "/catalog/leagues", label: "Ліги", icon: Trophy },
    { href: "/catalog/teams", label: "Команди", icon: Users },
  ];

  return (
    <div className="catalog-bg">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-50 w-full bg-[#001e28]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-7 h-7 rounded-lg bg-[#ee2e24] flex items-center justify-center transition-transform group-hover:scale-105">
                  <Home className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-white font-black text-base tracking-tight hidden sm:block">
                  MY<span className="text-[#ee2e24]">SPORTS</span>
                </span>
              </Link>

              <ChevronRight className="h-4 w-4 text-white/30" />

              <nav className="flex items-center gap-1">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="filter-btn flex items-center gap-1.5 no-underline"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
              <input
                type="text"
                placeholder="Швидкий пошук…"
                className="search-glass pl-9 pr-4 py-2 text-sm w-52"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
