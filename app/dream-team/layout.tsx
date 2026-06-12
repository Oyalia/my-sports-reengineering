import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Paywall } from "@/components/premium/Paywall";
import { Trophy } from "lucide-react";
import "@/app/catalog/catalog.css";

export default async function DreamTeamLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  
  let hasAccess = false;
  
  const userId = (session?.user as any)?.id;
  if (userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { tier: true, role: true }
    });
    if (dbUser && (dbUser.tier === "PREMIUM" || (dbUser.role as string) === "ADMIN" || (dbUser.role as string) === "ANALYST")) {
      hasAccess = true;
    }
  }

  if (!hasAccess) {
    return (
      <div className="catalog-bg min-h-screen relative flex flex-col">
        <Header />
        <main className="relative z-10 flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white uppercase tracking-wide">Команда Мрії</h1>
              <p className="text-sm font-medium text-white/50">Збери свій ідеальний склад</p>
            </div>
          </div>
          <Paywall 
            title="Доступно тільки з Premium"
            description="Розблокуй конструктор Команди Мрії, зберігай свої склади, ділися ними з друзями та змагайся у глобальному рейтингу з підпискою MySports Pro."
            className="mt-12 max-w-3xl mx-auto"
          />
        </main>
      </div>
    );
  }

  // If they have access, render without Header to keep the custom Dream Team UI
  return <>{children}</>;
}
