import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { CreateNewsForm } from "./CreateNewsForm";

export default async function CreateNewsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "CONTENT_MANAGER" && user?.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="catalog-bg min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8 relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#3b82f6]" />
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Створення Новини</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-[#3b82f6]/20">
          <CreateNewsForm />
        </div>
      </div>
    </div>
  );
}
