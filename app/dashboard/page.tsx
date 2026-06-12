import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { 
  Activity, Award, Settings, User as UserIcon, Star,
  Users, Shield, ArrowRight, Bell, FileText, Trophy, CalendarRange, Flame, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LogoutButton from "./LogoutButton";
import { UserStatsClient } from "./UserStatsClient";
import { SavedItemsClient } from "./SavedItemsClient";
import { SportImage } from "@/components/catalog/SportImage";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userName = session.user?.name || "Користувач";
  const userId = (session.user as any)?.id;

  if (!userId) redirect("/login");
  
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { 
      role: true,
      tier: true,
      fantasyTeams: {
        orderBy: { createdAt: "desc" },
        include: {
          picks: {
            include: { player: { select: { image: true, name: true } } }
          }
        }
      },
      favoriteMatches: {
        take: 3,
        include: { match: { include: { homeTeam: true, awayTeam: true } } }
      }
    }
  });
  
  const role = dbUser?.role || "USER";

  const stats = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      _count: {
        select: {
          followedTeams: true,
          followedPlayers: true,
          favoriteMatches: true,
        }
      },
      fantasyTeams: {
        select: { points: true }
      }
    }
  });

  const [globalPlayers, globalMatches, globalLeagues] = await Promise.all([
    prisma.player.count(),
    prisma.match.count(),
    prisma.league.count()
  ]);

  const totalFantasyPoints = stats?.fantasyTeams.reduce((sum, t) => sum + t.points, 0) || 0;

  let recentUsers: any[] = [];
  let pendingNewsCount = 0;
  
  if (role === "ADMIN") {
    recentUsers = await prisma.user.findMany({
      take: 4,
      orderBy: { email: "asc" }, // using email or a date if exists
    });
    pendingNewsCount = await prisma.news.count({ where: { status: "PENDING" } });
  }

  let managerStats = { approved: 0, pending: 0, rejected: 0 };
  if (role === "CONTENT_MANAGER") {
    const news = await prisma.news.groupBy({
      by: ['status'],
      where: { authorId: userId },
      _count: true
    });
    news.forEach(n => {
      if (n.status === 'APPROVED') managerStats.approved = n._count;
      if (n.status === 'PENDING') managerStats.pending = n._count;
      if (n.status === 'REJECTED') managerStats.rejected = n._count;
    });
  }

  const getRoleLabel = (r: string) => {
    switch (r) {
      case "ADMIN": return "Адміністратор";
      case "CONTENT_MANAGER": return "Контент Менеджер";
      default: return "Користувач";
    }
  };

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />
      
      {/* Left decorative stripes */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Right decorative stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
        <main className="w-full py-10">
          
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
              
              {role !== "USER" ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-[#f59e0b] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <Trophy className="h-6 w-6 text-[#f59e0b]" />
                    </div>
                    <span className="text-3xl font-black text-white tracking-tighter">{globalLeagues}</span>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Турнірів у базі</span>
                  </div>
                  <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-[#3b82f6] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3b82f6]/20 to-transparent border border-[#3b82f6]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                      <Users className="h-6 w-6 text-[#3b82f6]" />
                    </div>
                    <span className="text-3xl font-black text-white tracking-tighter">{globalPlayers}</span>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Профілів гравців</span>
                  </div>
                  <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-[#10b981] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10b981]/20 to-transparent border border-[#10b981]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <CalendarRange className="h-6 w-6 text-[#10b981]" />
                    </div>
                    <span className="text-3xl font-black text-white tracking-tighter">{globalMatches}</span>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">Матчів оброблено</span>
                  </div>
                  <div className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-[#ee2e24] rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none" />
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ee2e24]/20 to-transparent border border-[#ee2e24]/20 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                      <Flame className="h-6 w-6 text-[#ee2e24]" />
                    </div>
                    <span className="text-xl font-black text-white tracking-tighter mt-1">Експерт</span>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2">Ранг</span>
                  </div>
                </div>
              ) : (
                <UserStatsClient fantasyCount={stats?.fantasyTeams?.length || dbUser?.fantasyTeams?.length || 0} />
              )}

              {/* Role-Specific Panels */}
              {role === "ADMIN" && (
                <section className="glass-card border border-[#ee2e24]/20 rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#ee2e24] rounded-full blur-[60px] opacity-10 pointer-events-none" />
                  <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                    <Shield className="w-6 h-6 text-[#ee2e24]" /> 
                    Адміністративна панель
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10 mb-8">
                    <Link href="/admin/matches">
                      <Button className="w-full bg-[#ee2e24]/10 hover:bg-[#ee2e24]/20 text-white font-bold h-12 border border-[#ee2e24]/20">
                        Управління матчами
                      </Button>
                    </Link>
                    <Link href="/admin/stats">
                      <Button className="w-full bg-[#ee2e24]/10 hover:bg-[#ee2e24]/20 text-white font-bold h-12 border border-[#ee2e24]/20">
                        Редагування статистики
                      </Button>
                    </Link>
                    <Link href="/admin/users">
                      <Button className="w-full bg-[#ee2e24]/10 hover:bg-[#ee2e24]/20 text-white font-bold h-12 border border-[#ee2e24]/20">
                        Користувачі
                      </Button>
                    </Link>
                    <Link href="/admin/news-moderation">
                      <Button className="w-full bg-[#ee2e24]/10 hover:bg-[#ee2e24]/20 text-white font-bold h-12 border border-[#ee2e24]/20">
                        Модерація новин
                      </Button>
                    </Link>
                  </div>

                  {/* System Overview Widgets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                    <div className="bg-black/30 rounded-2xl p-5 border border-white/5">
                      <h4 className="text-sm font-bold text-white/50 uppercase mb-4">Системні задачі</h4>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full border-4 border-[#f59e0b] flex items-center justify-center text-2xl font-black text-white">
                          {pendingNewsCount}
                        </div>
                        <div>
                          <p className="text-white font-bold">Новини на перевірці</p>
                          <Link href="/admin/news-moderation" className="text-[#f59e0b] text-xs font-bold uppercase hover:underline mt-1 inline-block">
                            Перевірити зараз &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                    <div className="bg-black/30 rounded-2xl p-5 border border-white/5">
                      <h4 className="text-sm font-bold text-white/50 uppercase mb-4">Нові користувачі</h4>
                      <div className="space-y-2">
                        {recentUsers.map(u => (
                          <div key={u.id} className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0">
                            <span className="text-white truncate max-w-[120px]">{u.email}</span>
                            <span className={`px-2 py-0.5 rounded font-black uppercase text-[9px] ${
                              u.role === 'ADMIN' ? 'bg-red-500/20 text-red-500' : 'bg-white/10 text-white/50'
                            }`}>{u.role}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {role === "CONTENT_MANAGER" && (
                <section className="glass-card border border-[#3b82f6]/20 rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#3b82f6] rounded-full blur-[60px] opacity-10 pointer-events-none" />
                  <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                    <FileText className="w-6 h-6 text-[#3b82f6]" /> 
                    Панель Контент Менеджера
                  </h3>
                  <p className="text-sm text-white/50 mb-6">Створюйте новини використовуючи зручні шаблони. Усі новини проходять модерацію адміністратором перед публікацією.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10 mb-8">
                    <Link href="/content/news/new">
                      <Button className="w-full bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 text-white font-bold h-12 border border-[#3b82f6]/20">
                        Створити новину (Шаблон)
                      </Button>
                    </Link>
                    <Link href="/content/news/my-posts">
                      <Button className="w-full bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 text-white font-bold h-12 border border-[#3b82f6]/20">
                        Управління публікаціями
                      </Button>
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-4 relative z-10">
                    <div className="bg-black/30 rounded-xl p-4 text-center border border-white/5">
                      <div className="text-2xl font-black text-green-400">{managerStats.approved}</div>
                      <div className="text-[10px] text-white/50 uppercase font-bold mt-1">Схвалено</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-4 text-center border border-white/5">
                      <div className="text-2xl font-black text-yellow-400">{managerStats.pending}</div>
                      <div className="text-[10px] text-white/50 uppercase font-bold mt-1">На перевірці</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-4 text-center border border-white/5">
                      <div className="text-2xl font-black text-red-400">{managerStats.rejected}</div>
                      <div className="text-[10px] text-white/50 uppercase font-bold mt-1">Відхилено</div>
                    </div>
                  </div>
                </section>
              )}

              {/* User-Specific Panel */}
              {role === "USER" && (
                <div className="space-y-6">
                  {/* Fantasy Full View */}
                  {dbUser?.fantasyTeams && dbUser.fantasyTeams.length > 0 ? (
                    <section className="glass-card border border-[#10b981]/20 rounded-3xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-[#10b981] rounded-full blur-[80px] opacity-10 pointer-events-none" />
                      <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                        <Award className="w-6 h-6 text-[#10b981]" /> Всі Команди Мрії
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                        {dbUser.fantasyTeams.map(team => (
                          <Link href="/dream-team/saved" key={team.id} className="bg-black/40 border border-white/5 rounded-2xl p-5 hover:border-[#10b981]/30 transition-all hover:-translate-y-1 group no-underline">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h4 className="font-black text-white text-lg group-hover:text-[#10b981] transition-colors">{team.name}</h4>
                                <p className="text-xs text-white/40 font-bold mt-0.5 uppercase tracking-wider">Схема: {team.formation}</p>
                              </div>
                            </div>
                            
                            {/* Avatar Preview */}
                            <div className="bg-white/5 rounded-xl p-3 flex flex-wrap gap-2">
                              {team.picks.filter(p => !p.isBench).slice(0, 10).map((pick) => (
                                <div key={pick.id} className="w-10 h-10 rounded-full border border-white/10 overflow-hidden bg-[#0d1721] flex-shrink-0" title={pick.player.name}>
                                  {pick.player.image ? (
                                    <SportImage src={pick.player.image} alt={pick.player.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <UserIcon className="w-5 h-5 text-white/30" />
                                    </div>
                                  )}
                                </div>
                              ))}
                              {team.picks.filter(p => !p.isBench).length > 10 && (
                                <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden bg-[#10b981]/20 flex items-center justify-center flex-shrink-0">
                                  <span className="text-xs font-black text-[#10b981]">+{team.picks.filter(p => !p.isBench).length - 10}</span>
                                </div>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </section>
                  ) : (
                    <section className="glass-card border border-dashed border-white/20 rounded-3xl p-12 text-center">
                      <Award className="w-12 h-12 text-white/20 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">У вас ще немає Команди Мрії</h3>
                      <p className="text-white/50 mb-6">Створіть свій перший склад і почніть заробляти бали!</p>
                      <Link href="/dream-team">
                        <Button className="bg-[#10b981] hover:bg-[#059669] text-white font-bold">Створити зараз</Button>
                      </Link>
                    </section>
                  )}

                  {/* Saved Tier Lists & Votes */}
                  <SavedItemsClient />
                </div>
              )}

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
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Роль</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black uppercase tracking-wider ${
                        role === "ADMIN" ? "text-red-400" : role === "CONTENT_MANAGER" ? "text-blue-400" : "text-white"
                      }`}>
                        {getRoleLabel(role)}
                      </span>
                    </div>
                  </div>
                  {role === "USER" && (
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20">
                      <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Підписка</span>
                      {dbUser?.tier === "PREMIUM" ? (
                        <span className="text-xs font-black text-[#f59e0b] uppercase tracking-wider flex items-center gap-1">
                          <Star className="w-3 h-3 fill-[#f59e0b]" /> Premium
                        </span>
                      ) : (
                        <span className="text-xs font-black text-white/60 uppercase tracking-wider flex items-center gap-1">
                          Звичайна
                        </span>
                      )}
                    </div>
                  )}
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
