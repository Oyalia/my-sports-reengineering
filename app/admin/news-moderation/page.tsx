import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, FileCheck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { NewsActionButtons } from "./NewsActionButtons";

export default async function AdminNewsModerationPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const pendingNews = await prisma.news.findMany({
    where: { status: "PENDING" },
    include: { author: true },
    orderBy: { createdAt: "desc" }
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
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Модерація новин</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-[#ee2e24]/20">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
            <FileCheck className="w-5 h-5 text-[#ee2e24]" /> Очікують на перевірку
          </h2>

          {pendingNews.length === 0 ? (
            <div className="text-center p-8 border border-white/5 rounded-xl bg-white/5">
              <p className="text-white/50 font-bold">Немає новин, що очікують на модерацію.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingNews.map(news => (
                <div key={news.id} className="bg-white/5 border border-white/5 rounded-xl p-5">
                  <h3 className="text-lg font-bold text-white">{news.title}</h3>
                  <p className="text-xs text-white/40 mt-1">Автор: {news.author.email} • {new Date(news.createdAt).toLocaleString()}</p>
                  <p className="text-sm text-white/70 mt-3 line-clamp-2">{news.content}</p>
                  
                  <NewsActionButtons newsId={news.id} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
