import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { CatalogSidebar } from "@/components/catalog/CatalogSidebar";
import { 
  Activity, Award, Settings, User as UserIcon, Star,
  Users, Shield, ArrowRight, Bell, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LogoutButton from "./LogoutButton";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userName = session.user?.name || "Користувач";

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />
      
      {/* Left decorative stripes */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Right decorative stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex gap-0 relative z-10">
        
        {/* Unified Sidebar */}
        <CatalogSidebar />

        <main className="flex-1 min-w-0 py-8 lg:pl-8">
          
          {/* Welcome Banner */}
          <div className="relative overflow-hidden glass-card rounded-3xl p-8 flex flex-col justify-center shadow-xl mb-8 border border-white/10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#ee2e24] rounded-full blur-[100px] -mr-20 -mt-20 opacity-20 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3b82f6] rounded-full blur-[100px] -ml-20 -mb-20 opacity-10 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <UserIcon className="h-5 w-5 text-[#ee2e24]" />
                  <span className="text-[#ee2e24] text-sm font-semibold uppercase tracking-widest">
                    Особистий кабінет
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Вітаємо, {userName}!</h2>
                <p className="text-white/60 max-w-xl text-sm md:text-base leading-relaxed">
                  Твій персональний дашборд. Відстежуй улюблені матчі, аналізуй статистику гравців та керуй своїми спортивними вподобаннями в одному місці.
                </p>
              </div>
              <div className="flex flex-col gap-3 min-w-[200px]">
                <Link href="/favorites">
                  <Button className="w-full bg-[#ee2e24] hover:bg-[#d42820] text-white flex items-center justify-center gap-2">
                    <Star className="w-4 h-4" /> Моє улюблене
                  </Button>
                </Link>
                <LogoutButton />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#f59e0b] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    <Award className="h-6 w-6 text-[#f59e0b]" />
                  </div>
                  <span className="text-3xl font-black text-white tracking-tighter">24</span>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Очки Fantasy</span>
                </div>
                <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#3b82f6] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3b82f6]/20 to-transparent border border-[#3b82f6]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                    <Shield className="h-6 w-6 text-[#3b82f6]" />
                  </div>
                  <span className="text-3xl font-black text-white tracking-tighter">12</span>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Клуби</span>
                </div>
                <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#10b981] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10b981]/20 to-transparent border border-[#10b981]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    <Users className="h-6 w-6 text-[#10b981]" />
                  </div>
                  <span className="text-3xl font-black text-white tracking-tighter">8</span>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Гравці</span>
                </div>
                <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#ee2e24] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ee2e24]/20 to-transparent border border-[#ee2e24]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                    <Star className="h-6 w-6 text-[#ee2e24]" />
                  </div>
                  <span className="text-3xl font-black text-white tracking-tighter">5</span>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Матчі</span>
                </div>
              </div>

              {/* Activity Feed */}
              <section className="glass-card p-6 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 mix-blend-overlay"></div>
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <h3 className="text-lg font-black flex items-center gap-2 text-white">
                    <Activity className="h-5 w-5 text-[#ee2e24]" /> Осіння Активність
                  </h3>
                </div>
                
                <div className="space-y-3 relative z-10">
                  {[
                    { title: "Новий коментар", time: "2 год тому", desc: "До матчу Реал Мадрид - Барселона", color: "text-[#3b82f6]", bg: "bg-[#3b82f6]/10" },
                    { title: "Трансфер", time: "5 год тому", desc: "Гравець доданий до улюблених", color: "text-[#10b981]", bg: "bg-[#10b981]/10" },
                    { title: "Матч завершено", time: "Вчора", desc: "Матч Арсенал - Челсі (2:1)", color: "text-[#ee2e24]", bg: "bg-[#ee2e24]/10" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all group">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${item.bg} ${item.color} shrink-0 group-hover:scale-110 transition-transform`}>
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm text-white group-hover:text-[#ee2e24] transition-colors">{item.title}</span>
                          <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">{item.time}</span>
                        </div>
                        <p className="text-xs text-white/50">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </div>

            {/* Right Column */}
            <div className="space-y-6">
              
              {/* Profile Card */}
              <section className="glass-card p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-white/10 to-transparent rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                <div className="flex flex-col items-center text-center gap-3 mb-6 relative z-10">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#ee2e24] to-[#f59e0b] p-1 flex items-center justify-center shadow-lg shadow-[#ee2e24]/20">
                    <div className="w-full h-full rounded-full bg-[#001e28] flex items-center justify-center overflow-hidden">
                       <UserIcon className="h-8 w-8 text-white/70" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-white text-xl leading-tight tracking-tight">{userName}</h3>
                    <span className="text-xs font-bold text-white/40 uppercase tracking-widest">{session.user?.email}</span>
                  </div>
                </div>
                
                <div className="space-y-2 relative z-10">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Статус</span>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                      <span className="text-xs font-black text-white uppercase">Активний</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20">
                    <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Підписка</span>
                    <span className="text-xs font-black text-[#f59e0b] uppercase tracking-wider flex items-center gap-1">
                      <Star className="w-3 h-3 fill-[#f59e0b]" /> Premium
                    </span>
                  </div>
                </div>
              </section>

              {/* Quick Links */}
              <section className="glass-card border border-white/5 rounded-3xl p-6">
                <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-4">Навігація</h3>
                <div className="space-y-2">
                  {[
                    { label: "Улюблене", href: "/favorites", icon: Star },
                    { label: "Каталог", href: "/catalog/teams", icon: FileText },
                    { label: "Live результати", href: "/matches", icon: Activity },
                    { label: "Налаштування", href: "#", icon: Settings },
                  ].map((link) => (
                    <Link 
                      key={link.label} 
                      href={link.href}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#ee2e24]/10 group-hover:scale-110 transition-all">
                        {link.icon && <link.icon className="h-4 w-4 text-white/40 group-hover:text-[#ee2e24] transition-colors" />}
                      </div>
                      <span className="text-sm font-bold text-white/70 group-hover:text-white transition-colors">{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-50 text-[#ee2e24] transition-all -translate-x-2 group-hover:translate-x-0" />
                    </Link>
                  ))}
                </div>
              </section>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
