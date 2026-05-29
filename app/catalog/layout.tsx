import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, Trophy, Users, ChevronRight } from "lucide-react";
import "./catalog.css";
import { CatalogSidebar } from "@/components/catalog/CatalogSidebar";
import { Header } from "@/components/layout/Header";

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
      <Header />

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
