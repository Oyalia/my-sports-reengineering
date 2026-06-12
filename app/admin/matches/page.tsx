import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, CalendarDays } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { MatchRowAdmin } from "./MatchRowAdmin";

export default async function AdminMatchesPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const matches = await prisma.match.findMany({
    take: 10,
    orderBy: { startTime: "desc" },
    include: { homeTeam: true, awayTeam: true, league: true }
  });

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
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Управління матчами</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-[#ee2e24]/20">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#ee2e24]" /> Останні матчі
            </h2>
            <button className="bg-[#ee2e24] hover:bg-[#d42820] text-white px-4 py-2 rounded-lg font-bold transition-colors">
              Створити матч
            </button>
          </div>

          <div className="space-y-3">
            {matches.map(m => (
              <MatchRowAdmin key={m.id} match={m} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
