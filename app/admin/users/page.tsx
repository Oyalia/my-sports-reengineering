import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, Users } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { UserRoleSelect, DeleteUserButton } from "./UserActions";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const usersList = await prisma.user.findMany({
    take: 20,
    orderBy: { email: "asc" }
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
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Користувачі</h1>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-[#ee2e24]/20">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-[#ee2e24]" /> Список користувачів
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] text-white/40 uppercase tracking-widest border-b border-white/10">
                <tr>
                  <th className="pb-3 font-bold">Email</th>
                  <th className="pb-3 font-bold">Ім'я</th>
                  <th className="pb-3 font-bold">Роль</th>
                  <th className="pb-3 font-bold text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {usersList.map(u => (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 text-sm font-bold text-white">{u.email}</td>
                    <td className="py-4 text-sm text-white/70">{u.name || "-"}</td>
                    <td className="py-4">
                      <UserRoleSelect userId={u.id} currentRole={u.role} />
                    </td>
                    <td className="py-4 text-right">
                      <DeleteUserButton userId={u.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
