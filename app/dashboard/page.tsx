import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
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

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userName = session.user?.name || "Користувач";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#001018] text-white font-sans selection:bg-[#ee2e24]/30">
      {/* ── TOP NAVIGATION ────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-[#001e28]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-lg bg-[#ee2e24] flex items-center justify-center transition-transform group-hover:scale-105">
                  <Home className="h-4 w-4 text-white" />
                </div>
                <span className="hidden sm:block text-white font-black text-lg tracking-tight">
                  MY<span className="text-[#ee2e24]">SPORTS</span>
                </span>
              </Link>
              <div className="h-6 w-px bg-white/10 hidden sm:block" />
              <h1 className="text-sm font-bold text-white/90 hidden md:block">Кабінет аналітики</h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <button className="p-2 text-white/60 hover:text-white transition-colors">
                <Bell className="h-5 w-5" />
              </button>
              <div className="h-8 w-px bg-white/10" />
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-xs font-bold text-white">{userName}</span>
                  <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Premium</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#ee2e24] to-[#b91c1c] flex items-center justify-center text-sm font-black shadow-lg shadow-red-900/20 border border-white/10">
                  {userInitial}
                </div>
                <LogoutButton />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ── WELCOME & STATS ──────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-[#001e28] to-[#002a3a] border border-white/5 rounded-3xl p-8 flex flex-col justify-center">
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Вітаємо, {userName}!</h2>
              <p className="text-white/60 max-w-lg text-sm md:text-base leading-relaxed">
                Твій персональний дашборд готовий. Відстежуй улюблені матчі, аналізуй статистику гравців та керуй своїми спортивними вподобаннями в одному місці.
              </p>
              <div className="flex gap-3 mt-6">
                <button className="px-6 py-2.5 bg-[#ee2e24] hover:bg-[#d9261c] text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-red-900/20 flex items-center gap-2">
                  <Activity className="h-4 w-4" /> Перейти до Live
                </button>
                <button className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-sm font-bold transition-all">
                  Налаштування
                </button>
              </div>
            </div>
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[100px] -mr-20 -mt-20" />
            <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-blue-600/10 rounded-full blur-[80px]" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center mb-3">
                <Award className="h-5 w-5 text-yellow-500" />
              </div>
              <span className="text-2xl font-black text-white">24</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Очки Fantasy</span>
            </div>
            <div className="bg-card border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
                <Shield className="h-5 w-5 text-blue-500" />
              </div>
              <span className="text-2xl font-black text-white">12</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Клуби</span>
            </div>
            <div className="bg-card border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                <Users className="h-5 w-5 text-emerald-500" />
              </div>
              <span className="text-2xl font-black text-white">8</span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">Гравці</span>
            </div>
            <div className="bg-card border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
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
                  <div key={i} className="bg-card border border-white/5 hover:border-white/10 rounded-xl p-4 transition-colors cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-2 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full bg-zinc-800" />
                          <span className="text-sm font-medium">Команда {i*2-1}</span>
                          <span className="ml-auto text-sm font-black">2</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full bg-zinc-800" />
                          <span className="text-sm font-medium">Команда {i*2}</span>
                          <span className="ml-auto text-sm font-black text-white/40">1</span>
                        </div>
                      </div>
                      <div className="h-10 w-px bg-white/5 mx-6" />
                      <div className="flex flex-col items-center min-w-[60px]">
                        <span className="text-[10px] font-bold text-[#ee2e24] uppercase">КГ</span>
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
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="h-5 w-5 text-blue-500" />
                  <h3 className="text-lg font-bold">Клуби</h3>
                </div>
                <div className="bg-card border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
                  {["Реал Мадрид", "Ліверпуль", "Шахтар Донецьк"].map((club) => (
                    <div key={club} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/5 flex items-center justify-center text-[10px] font-bold">
                        {club[0]}
                      </div>
                      <span className="text-sm font-medium group-hover:text-white transition-colors">{club}</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-auto text-white/10 group-hover:text-white/40 transition-colors" />
                    </div>
                  ))}
                  <button className="w-full py-3 text-xs font-bold text-white/40 hover:text-white hover:bg-white/5 transition-all">
                    + Додати клуб
                  </button>
                </div>
              </section>

              {/* Гравці */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-emerald-500" />
                  <h3 className="text-lg font-bold">Гравці</h3>
                </div>
                <div className="bg-card border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
                  {["Кіліан Мбаппе", "Мохамед Салах", "Михайло Мудрик"].map((player) => (
                    <div key={player} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 border border-white/5 flex items-center justify-center text-[10px] font-bold">
                        {player[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium group-hover:text-white transition-colors">{player}</span>
                        <span className="text-[10px] text-white/40 uppercase">Нападник</span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 ml-auto text-white/10 group-hover:text-white/40 transition-colors" />
                    </div>
                  ))}
                  <button className="w-full py-3 text-xs font-bold text-white/40 hover:text-white hover:bg-white/5 transition-all">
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

