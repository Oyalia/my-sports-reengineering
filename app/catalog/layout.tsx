import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, Trophy, Users, ChevronRight } from "lucide-react";
import "./catalog.css";
import { CatalogSidebar } from "@/components/catalog/CatalogSidebar";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Каталог | Ліги, Команди, Гравці",
  description: "Переглядайте ліги, команди та гравців у нашій спортивній базі даних",
};

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />

      {/* Left decorative stripes */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Right decorative stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Two-column layout: sidebar + main */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex gap-0 relative z-10">
        <CatalogSidebar />

        <main className="flex-1 min-w-0 py-8 lg:pl-8">
          {children}
        </main>
      </div>
    </div>
  );
}
