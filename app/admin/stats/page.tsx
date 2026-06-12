import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, BarChart3 } from "lucide-react";
import { Header } from "@/components/layout/Header";

export default async function AdminStatsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="catalog-bg min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#ee2e24]" />
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Редагування статистики</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-12 border border-[#ee2e24]/20 text-center">
          <BarChart3 className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Модуль в розробці</h2>
          <p className="text-white/50">Тут ви зможете масово редагувати статистику гравців, турнірні таблиці та інші дані.</p>
        </div>
      </div>
    </div>
  );
}
