import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { NewsDeleteButton } from "./NewsDeleteButton";

export default async function MyPostsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "CONTENT_MANAGER" && user?.role !== "ADMIN") redirect("/dashboard");

  const myNews = await prisma.news.findMany({
    where: { authorId: user.id },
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
            <FileText className="w-8 h-8 text-[#3b82f6]" />
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Мої публікації</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-[#3b82f6]/20">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Список новин
            </h2>
            <Link href="/content/news/new" className="bg-[#3b82f6] hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold transition-colors">
              Створити ще
            </Link>
          </div>

          {myNews.length === 0 ? (
            <div className="text-center p-8 border border-white/5 rounded-xl bg-white/5">
              <p className="text-white/50 font-bold">Ви ще не створювали жодних новин.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myNews.map(news => (
                <div key={news.id} className="bg-white/5 border border-white/5 rounded-xl p-5 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-white">{news.title}</h3>
                      {news.status === "APPROVED" && <span className="flex items-center gap-1 text-[10px] font-black uppercase text-green-400 bg-green-400/10 px-2 py-0.5 rounded"><CheckCircle className="w-3 h-3" /> Опубліковано</span>}
                      {news.status === "PENDING" && <span className="flex items-center gap-1 text-[10px] font-black uppercase text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded"><Clock className="w-3 h-3" /> На перевірці</span>}
                      {news.status === "REJECTED" && <span className="flex items-center gap-1 text-[10px] font-black uppercase text-red-400 bg-red-400/10 px-2 py-0.5 rounded"><XCircle className="w-3 h-3" /> Відхилено</span>}
                    </div>
                    <p className="text-xs text-white/40 mb-3">{new Date(news.createdAt).toLocaleString()}</p>
                    <p className="text-sm text-white/70 line-clamp-2 max-w-3xl">{news.content}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white font-bold text-xs rounded transition-colors">
                      Редагувати
                    </button>
                    <NewsDeleteButton newsId={news.id} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
