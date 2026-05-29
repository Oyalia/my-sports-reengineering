import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { 
  Activity, 
  Award, 
  Settings, 
  Home,
  User as UserIcon,
  Star,
  Users,
  Shield,
  ArrowRight,
  LogOut,
  Bell,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";

import { CatalogHeaderControls } from "@/components/catalog/CatalogHeaderControls";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userName = session.user?.name || "Користувач";

  return (
    <div className="catalog-bg min-h-screen selection:bg-[#ee2e24]/30">
      {/* Top navigation bar (Matched with Catalog) */}
      <header className="sticky top-0 z-50 w-full bg-[#001018]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[57px]">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-7 h-7 rounded-lg bg-[#ee2e24] flex items-center justify-center transition-transform group-hover:scale-105">
                  <Home className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-white font-black text-base tracking-tight hidden sm:block">
                  MY<span className="text-[#ee2e24]">SPORTS</span>
                </span>
              </Link>
              <div className="hidden lg:flex items-center gap-2 text-white/50 text-sm ml-4">
                <Link href="/" className="hover:text-white transition-colors no-underline text-white/40">Головна</Link>
                <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                <span className="text-white">Особистий кабінет</span>
              </div>
            </div>

            <CatalogHeaderControls />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        
        {/* ── WELCOME & STATS ──────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 relative overflow-hidden bg-[#00131a] border border-white/5 rounded-3xl p-8 flex flex-col justify-center shadow-xl">
            {/* Tailwind Docs Diagonal Grid Pattern */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: "#00131a",
                backgroundImage: "repeating-linear-gradient(315deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 1px, transparent 0, transparent 50%)",
                backgroundSize: "10px 10px",
              }}
            />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Вітаємо, {userName}!</h2>
              <p className="text-white/60 max-w-lg text-sm md:text-base leading-relaxed">
                Твій персональний дашборд готовий. Відстежуй улюблені матчі, аналізуй статистику гравців та керуй своїми спортивними вподобаннями в одному місці.
              </p>
              <div className="flex gap-3 mt-6">
                <div className="glass-card border border-white/5 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Activity className="h-5 w-5 text-[#ee2e24]" /> Активність
                  </h3>
                  <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <Settings className="h-4 w-4 text-white/40" />
                  </button>
                </div>
                
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                  {[
                    { title: "Новий коментар", time: "2 год тому", desc: "До матчу Реал - Барселона" },
                    { title: "Трансфер", time: "5 год тому", desc: "Гравець доданий до улюблених" },
                    { title: "Прогноз успішний", time: "Вчора", desc: "Матч Арсенал - Челсі завершився" },
                  ].map((item, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      {/* Icon */}
                      <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-[#00131a] bg-white/10 text-white/50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 relative">
                        <div className="w-2 h-2 rounded-full bg-[#ee2e24]" />
                      </div>
                      
                      {/* Content */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl glass-card border border-white/5 shadow-sm group-hover:bg-white/5 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm text-white/90">{item.title}</span>
                          <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider">{item.time}</span>
                        </div>
                        <p className="text-xs text-white/50">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                <button className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                  <Settings className="h-4 w-4" /> Налаштування
                </button>
              </div>
            </div>
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#ee2e24] rounded-full blur-[100px] -mr-20 -mt-20 opacity-20 pointer-events-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card border border-white/5 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-[#f59e0b]/10 flex items-center justify-center mb-3">
                <Award className="h-5 w-5 text-[#f59e0b]" />
              </div>
              <span className="text-2xl font-black text-white">24</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Очки Fantasy</span>
            </div>
            <div className="glass-card border border-white/5 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-[#3b82f6]/10 flex items-center justify-center mb-3">
                <Shield className="h-5 w-5 text-[#3b82f6]" />
              </div>
              <span className="text-2xl font-black text-white">12</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Клуби</span>
            </div>
            <div className="glass-card border border-white/5 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-[#10b981]/10 flex items-center justify-center mb-3">
                <Users className="h-5 w-5 text-[#10b981]" />
              </div>
              <span className="text-2xl font-black text-white">8</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Гравці</span>
            </div>
            <div className="glass-card border border-white/5 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-[#ee2e24]/10 flex items-center justify-center mb-3">
                <Star className="h-5 w-5 text-[#ee2e24]" />
              </div>
              <span className="text-2xl font-black text-white">5</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Матчі</span>
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT GRID ───────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (Content) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Улюблені матчі */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-[#ee2e24]" />
                  <h3 className="text-lg font-bold">Улюблені матчі</h3>
                </div>
                <button className="text-xs font-bold text-[#ee2e24] hover:underline">Дивитись всі</button>
              </div>
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="glass-card border border-white/5 hover:bg-white/5 hover:border-white/10 rounded-2xl p-4 transition-colors cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-2 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[8px] font-bold">К{i*2-1}</div>
                          <span className="text-sm font-medium">Команда {i*2-1}</span>
                          <span className="ml-auto text-sm font-black">2</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[8px] font-bold text-white/40">К{i*2}</div>
                          <span className="text-sm font-medium text-white/60">Команда {i*2}</span>
                          <span className="ml-auto text-sm font-black text-white/40">1</span>
                        </div>
                      </div>
                      <div className="h-10 w-px bg-white/5 mx-6" />
                      <div className="flex flex-col items-center min-w-[60px]">
                        <span className="text-[10px] font-bold text-[#ee2e24] uppercase">FT</span>
                        <span className="text-xs text-white/40">21.04</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-white/60 ml-4 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Клуби & Гравці Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Клуби */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-[#3b82f6]" />
                    <h3 className="text-lg font-bold">Клуби</h3>
                  </div>
                  <Link href="/catalog/teams" className="text-xs font-bold text-[#3b82f6] hover:underline">Каталог</Link>
                </div>
                <div className="glass-card border border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
                  {["Реал Мадрид", "Манчестер Сіті", "Арсенал"].map((club) => (
                    <div key={club} className="flex items-center gap-3 px-5 py-4 hover:bg-white/5 transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                        {club[0]}
                      </div>
                      <span className="text-sm font-bold group-hover:text-white text-white/80 transition-colors">{club}</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-auto text-white/10 group-hover:text-white/40 transition-colors" />
                    </div>
                  ))}
                  <button className="w-full py-4 text-xs font-bold text-white/40 hover:text-white hover:bg-white/5 transition-all uppercase tracking-widest">
                    + Додати клуб
                  </button>
                </div>
              </section>

              {/* Гравці */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#10b981]" />
                    <h3 className="text-lg font-bold">Гравці</h3>
                  </div>
                  <Link href="/catalog/search" className="text-xs font-bold text-[#10b981] hover:underline">Знайти</Link>
                </div>
                <div className="glass-card border border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
                  {["Ерлінг Голанд", "Джуд Беллінгем", "Вінісіус Жуніор"].map((player) => (
                    <div key={player} className="flex items-center gap-3 px-5 py-4 hover:bg-white/5 transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-full bg-[#10b981]/10 flex items-center justify-center text-white text-[10px] font-black shadow-inner">
                        {player.split(' ').map(n=>n[0]).join('').substring(0,2)}
                      </div>
                      <span className="text-sm font-bold text-white/80 group-hover:text-white transition-colors">{player}</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-auto text-white/10 group-hover:text-white/40 transition-colors" />
                    </div>
                  ))}
                  <button className="w-full py-4 text-xs font-bold text-white/40 hover:text-white hover:bg-white/5 transition-all uppercase tracking-widest">
                    + Додати гравця
                  </button>
                </div>
              </section>

            </div>
          </div>

          {/* Right Column (Widgets & Links) */}
          <div className="space-y-6">
            
            {/* Quick Links */}
            <section className="bg-card border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-4">Швидкий доступ</h3>
              <div className="space-y-2">
                {[
                  { label: "Стрічка новин", href: "/", icon: FileText },
                  { id: "nav-matches", label: "Live результати", href: "/matches", icon: Activity },
                  { label: "Налаштування профілю", href: "#", icon: Settings },
                ].map((link) => (
                  <Link 
                    key={link.label} 
                    href={link.href}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#ee2e24]/10 transition-colors">
                      {link.icon && <link.icon className="h-4 w-4 text-white/40 group-hover:text-[#ee2e24]" />}
                    </div>
                    <span className="text-sm font-semibold">{link.label}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Profile Info */}
            <section className="bg-card border border-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <UserIcon className="h-4 w-4 text-white/40" />
                <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest">Мій профіль</h3>
              </div>
              <div className="space-y-3">
                <div className="flex flex-col">
                  <span className="text-[10px] text-white/40 uppercase font-bold">Email</span>
                  <span className="text-sm truncate">{session.user?.email}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-white/40 uppercase font-bold">Статус</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ee2e24] shadow-[0_0_8px_rgba(238,46,36,0.5)]" />
                    <span className="text-xs font-bold text-white">Premium Активний</span>
                  </div>
                </div>
              </div>
            </section>

          </div>

        </div>

      </main>

      {/* Footer hint */}
      <footer className="max-w-7xl mx-auto px-4 py-8 border-t border-white/5 mt-12">
        <p className="text-[10px] text-white/20 text-center uppercase tracking-[0.2em]">
          MYSPORTS Analytics Platform • 2026
        </p>
      </footer>
    </div>
  );
}

// Simple FileText replacement if missing (but it should exist)
function FileText({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
  );
}

