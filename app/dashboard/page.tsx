import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Star, User as UserIcon } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { fetchDashboardData } from "@/lib/services/dashboard.service";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import LogoutButton from "./LogoutButton";
import { UserStatsClient } from "./UserStatsClient";
import {
  AdminDashboardPanel,
  ContentManagerDashboardPanel,
  DashboardProfileSidebar,
  GlobalStatsStrip,
  UserFantasyPanel,
} from "@/components/dashboard/DashboardRolePanels";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!session || !userId) {
    redirect("/login");
  }

  const userName = session.user.name || "Користувач";
  const dashboard = await fetchDashboardData(userId);
  const { dbUser, role, tier, counts, recentUsers, pendingNewsCount, managerStats } = dashboard;

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />

      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
        <main className="w-full py-10">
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
                <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
                  Вітаємо, {userName}!
                </h2>
                <p className="text-white/60 max-w-xl text-sm md:text-base leading-relaxed">
                  Твій персональний дашборд. Відстежуй улюблені матчі, аналізуй статистику гравців та
                  керуй своїми спортивними вподобаннями в одному місці.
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
            <div className="lg:col-span-2 space-y-8">
              {role !== "USER" ? (
                <GlobalStatsStrip
                  globalLeagues={counts.globalLeagues}
                  globalPlayers={counts.globalPlayers}
                  globalMatches={counts.globalMatches}
                />
              ) : (
                <UserStatsClient fantasyCount={dbUser?.fantasyTeams.length ?? 0} />
              )}

              {role === "ADMIN" && (
                <AdminDashboardPanel
                  pendingNewsCount={pendingNewsCount}
                  recentUsers={recentUsers}
                />
              )}

              {role === "CONTENT_MANAGER" && <ContentManagerDashboardPanel stats={managerStats} />}

              {role === "USER" && <UserFantasyPanel teams={dbUser?.fantasyTeams ?? []} />}
            </div>

            <DashboardProfileSidebar
              userName={userName}
              email={session.user.email}
              role={role}
              tier={tier}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
