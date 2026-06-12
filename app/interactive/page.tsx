import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Paywall } from "@/components/premium/Paywall";
import { Activity, BarChart3, TrendingUp } from "lucide-react";
import "@/app/catalog/catalog.css";

export const metadata = {
  title: "Інтерактивний Дашборд | MySports UA",
};

export default async function InteractiveDashboardPage() {
  const session = await getServerSession(authOptions);
  
  let hasAccess = false;
  
  const userId = (session?.user as any)?.id;
  if (userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { tier: true, role: true }
    });
    // Give access if PREMIUM or ADMIN/ANALYST
    if (dbUser && (dbUser.tier === "PREMIUM" || (dbUser.role as string) === "ADMIN" || (dbUser.role as string) === "ANALYST")) {
      hasAccess = true;
    }
  }

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden flex flex-col">
      <Header />

      <main className="relative z-10 flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Activity className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white uppercase tracking-wide">Інтерактивна Аналітика</h1>
            <p className="text-sm font-medium text-white/50">Просунуті графіки та порівняння команд</p>
          </div>
        </div>

        {!hasAccess ? (
          <Paywall 
            title="Доступно тільки з Premium"
            description="Розблокуй інтерактивні графіки, теплові карти гравців (Heatmaps), порівняння xG (Expected Goals) та просунуту статистику з підпискою MySports Pro."
            className="mt-12 max-w-3xl mx-auto"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Fake premium content */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-white/10 flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-amber-400" /> Аналітика xG (Очікувані голи)</h3>
              </div>
              <div className="flex-1 flex items-center justify-center border border-white/5 rounded-xl bg-white/[0.02]">
                <p className="text-white/30 font-medium">Тут буде графік Chart.js / Recharts</p>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-white/10 flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold flex items-center gap-2"><TrendingUp className="w-4 h-4 text-amber-400" /> Форма команд</h3>
              </div>
              <div className="flex-1 flex flex-col gap-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-12 rounded-lg bg-white/5 border border-white/5 flex items-center px-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 mr-3" />
                    <div className="h-2 w-24 bg-white/10 rounded-full" />
                    <div className="ml-auto flex gap-1">
                      <div className="w-4 h-4 rounded bg-green-500/20 border border-green-500/50" />
                      <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/50" />
                      <div className="w-4 h-4 rounded bg-green-500/20 border border-green-500/50" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
