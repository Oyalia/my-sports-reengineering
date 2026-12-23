import Link from "next/link";
import type { SubscriptionTier, UserRole } from "@prisma/client";
import {
  Activity,
  ArrowRight,
  Award,
  CalendarRange,
  FileText,
  Flame,
  Settings,
  Shield,
  Star,
  Trophy,
  User as UserIcon,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SportImage } from "@/components/catalog/SportImage";
import { SavedItemsClient } from "@/app/dashboard/SavedItemsClient";
import type {
  DashboardManagerStats,
  DashboardRecentUser,
} from "@/lib/services/dashboard.service";

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "Адміністратор";
    case "CONTENT_MANAGER":
      return "Контент Менеджер";
    default:
      return "Користувач";
  }
}

export function GlobalStatsStrip({
  globalLeagues,
  globalPlayers,
  globalMatches,
}: {
  globalLeagues: number;
  globalPlayers: number;
  globalMatches: number;
}) {
  const items = [
    { label: "Турнірів у базі", value: globalLeagues, color: "#f59e0b", Icon: Trophy },
    { label: "Профілів гравців", value: globalPlayers, color: "#3b82f6", Icon: Users },
    { label: "Матчів оброблено", value: globalMatches, color: "#10b981", Icon: CalendarRange },
    { label: "Ранг", value: "Експерт", color: "#ee2e24", Icon: Flame },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {items.map(({ label, value, color, Icon }) => (
        <div
          key={label}
          className="glass-card p-5 flex flex-col items-center justify-center text-center group relative overflow-hidden"
        >
          <div
            className="absolute top-0 right-0 w-20 h-20 rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none"
            style={{ backgroundColor: color }}
          />
          <div
            className="w-12 h-12 rounded-xl border flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300"
            style={{ background: `${color}22`, borderColor: `${color}33` }}
          >
            <Icon className="h-6 w-6" style={{ color }} />
          </div>
          <span className="text-2xl font-black text-white tracking-tighter">{value}</span>
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AdminDashboardPanel({
  pendingNewsCount,
  recentUsers,
}: {
  pendingNewsCount: number;
  recentUsers: readonly DashboardRecentUser[];
}) {
  const links = [
    { href: "/admin/matches", label: "Управління матчами" },
    { href: "/admin/stats", label: "Редагування статистики" },
    { href: "/admin/users", label: "Користувачі" },
    { href: "/admin/news-moderation", label: "Модерація новин" },
  ];

  return (
    <section className="glass-card border border-[#ee2e24]/20 rounded-3xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#ee2e24] rounded-full blur-[60px] opacity-10 pointer-events-none" />
      <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
        <Shield className="w-6 h-6 text-[#ee2e24]" /> Адміністративна панель
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10 mb-8">
        {links.map((item) => (
          <Link key={item.href} href={item.href}>
            <Button className="w-full bg-[#ee2e24]/10 hover:bg-[#ee2e24]/20 text-white font-bold h-12 border border-[#ee2e24]/20">
              {item.label}
            </Button>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
        <div className="bg-black/30 rounded-2xl p-5 border border-white/5">
          <h4 className="text-sm font-bold text-white/50 uppercase mb-4">Системні задачі</h4>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full border-4 border-[#f59e0b] flex items-center justify-center text-2xl font-black text-white">
              {pendingNewsCount}
            </div>
            <div>
              <p className="text-white font-bold">Новини на перевірці</p>
              <Link
                href="/admin/news-moderation"
                className="text-[#f59e0b] text-xs font-bold uppercase hover:underline mt-1 inline-block"
              >
                Перевірити зараз &rarr;
              </Link>
            </div>
          </div>
        </div>
        <div className="bg-black/30 rounded-2xl p-5 border border-white/5">
          <h4 className="text-sm font-bold text-white/50 uppercase mb-4">Нові користувачі</h4>
          <div className="space-y-2">
            {recentUsers.map((u) => (
              <div
                key={u.id}
                className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0"
              >
                <span className="text-white truncate max-w-[120px]">{u.email}</span>
                <span
                  className={`px-2 py-0.5 rounded font-black uppercase text-[9px] ${
                    u.role === "ADMIN" ? "bg-red-500/20 text-red-500" : "bg-white/10 text-white/50"
                  }`}
                >
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContentManagerDashboardPanel({ stats }: { stats: DashboardManagerStats }) {
  return (
    <section className="glass-card border border-[#3b82f6]/20 rounded-3xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#3b82f6] rounded-full blur-[60px] opacity-10 pointer-events-none" />
      <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
        <FileText className="w-6 h-6 text-[#3b82f6]" /> Панель Контент Менеджера
      </h3>
      <p className="text-sm text-white/50 mb-6">
        Створюйте новини використовуючи зручні шаблони. Усі новини проходять модерацію
        адміністратором перед публікацією.
      </p>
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
          <div className="text-2xl font-black text-green-400">{stats.approved}</div>
          <div className="text-[10px] text-white/50 uppercase font-bold mt-1">Схвалено</div>
        </div>
        <div className="bg-black/30 rounded-xl p-4 text-center border border-white/5">
          <div className="text-2xl font-black text-yellow-400">{stats.pending}</div>
          <div className="text-[10px] text-white/50 uppercase font-bold mt-1">На перевірці</div>
        </div>
        <div className="bg-black/30 rounded-xl p-4 text-center border border-white/5">
          <div className="text-2xl font-black text-red-400">{stats.rejected}</div>
          <div className="text-[10px] text-white/50 uppercase font-bold mt-1">Відхилено</div>
        </div>
      </div>
    </section>
  );
}

interface FantasyTeamSummary {
  id: string;
  name: string;
  formation: string;
  picks: {
    id: string;
    isBench: boolean;
    player: { name: string; image: string | null };
  }[];
}

export function UserFantasyPanel({ teams }: { teams: readonly FantasyTeamSummary[] }) {
  return (
    <div className="space-y-6">
      {teams.length > 0 ? (
        <section className="glass-card border border-[#10b981]/20 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#10b981] rounded-full blur-[80px] opacity-10 pointer-events-none" />
          <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
            <Award className="w-6 h-6 text-[#10b981]" /> Всі Команди Мрії
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            {teams.map((team) => {
              const starters = team.picks.filter((p) => !p.isBench);
              return (
                <Link
                  href="/dream-team/saved"
                  key={team.id}
                  className="bg-black/40 border border-white/5 rounded-2xl p-5 hover:border-[#10b981]/30 transition-all hover:-translate-y-1 group no-underline"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-black text-white text-lg group-hover:text-[#10b981] transition-colors">
                        {team.name}
                      </h4>
                      <p className="text-xs text-white/40 font-bold mt-0.5 uppercase tracking-wider">
                        Схема: {team.formation}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 flex flex-wrap gap-2">
                    {starters.slice(0, 10).map((pick) => (
                      <div
                        key={pick.id}
                        className="w-10 h-10 rounded-full border border-white/10 overflow-hidden bg-[#0d1721] flex-shrink-0"
                        title={pick.player.name}
                      >
                        {pick.player.image ? (
                          <SportImage
                            src={pick.player.image}
                            alt={pick.player.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <UserIcon className="w-5 h-5 text-white/30" />
                          </div>
                        )}
                      </div>
                    ))}
                    {starters.length > 10 && (
                      <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden bg-[#10b981]/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-black text-[#10b981]">
                          +{starters.length - 10}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="glass-card border border-dashed border-white/20 rounded-3xl p-12 text-center">
          <Award className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">У вас ще немає Команди Мрії</h3>
          <p className="text-white/50 mb-6">
            Створіть свій перший склад і почніть заробляти бали!
          </p>
          <Link href="/dream-team">
            <Button className="bg-[#10b981] hover:bg-[#059669] text-white font-bold">
              Створити зараз
            </Button>
          </Link>
        </section>
      )}
      <SavedItemsClient />
    </div>
  );
}

export function DashboardProfileSidebar({
  userName,
  email,
  role,
  tier,
}: {
  userName: string;
  email: string | null | undefined;
  role: UserRole;
  tier: SubscriptionTier;
}) {
  const navLinks = [
    { label: "Улюблене", href: "/favorites", Icon: Star },
    { label: "Каталог", href: "/catalog/teams", Icon: FileText },
    { label: "Live результати", href: "/matches", Icon: Activity },
    { label: "Налаштування", href: "/pricing", Icon: Settings },
  ];

  return (
    <div className="space-y-6">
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
            <span className="text-xs font-bold text-white/40 uppercase tracking-widest">{email}</span>
          </div>
        </div>

        <div className="space-y-2 relative z-10">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Роль</span>
            <span
              className={`text-xs font-black uppercase tracking-wider ${
                role === "ADMIN"
                  ? "text-red-400"
                  : role === "CONTENT_MANAGER"
                  ? "text-blue-400"
                  : "text-white"
              }`}
            >
              {getRoleLabel(role)}
            </span>
          </div>
          {role === "USER" && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-[#f59e0b]/20 to-transparent border border-[#f59e0b]/20">
              <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">
                Підписка
              </span>
              {tier === "PREMIUM" ? (
                <span className="text-xs font-black text-[#f59e0b] uppercase tracking-wider flex items-center gap-1">
                  <Star className="w-3 h-3 fill-[#f59e0b]" /> Premium
                </span>
              ) : (
                <span className="text-xs font-black text-white/60 uppercase tracking-wider">
                  Звичайна
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="glass-card border border-white/5 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-4">Навігація</h3>
        <div className="space-y-2">
          {navLinks.map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#ee2e24]/10 group-hover:scale-110 transition-all">
                <Icon className="h-4 w-4 text-white/40 group-hover:text-[#ee2e24] transition-colors" />
              </div>
              <span className="text-sm font-bold text-white/70 group-hover:text-white transition-colors">
                {label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-50 text-[#ee2e24] transition-all -translate-x-2 group-hover:translate-x-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
