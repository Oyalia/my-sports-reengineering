import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SportImage } from "@/components/catalog/SportImage";
import Link from "next/link";
import { ArrowLeft, Users, User } from "lucide-react";
import { DeleteTeamButton } from "@/components/fantasy/DeleteTeamButton";

export default async function SavedTeamsPage() {
  const session = await getServerSession(authOptions);

  const userId = session?.user?.id;
  if (!userId) {
    redirect("/auth/signin");
  }

  const teams = await prisma.fantasyTeam.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      picks: {
        include: {
          player: {
            select: {
              name: true,
              image: true,
              marketValue: true,
              team: { select: { name: true } }
            }
          }
        }
      }
    }
  });

  return (
    <div className="min-h-screen bg-[#001018] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/dream-team" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Мої Команди</h1>
          </div>
        </div>

        {teams.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center">
            <Users className="w-16 h-16 text-white/20 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">У вас ще немає збережених команд</h2>
            <p className="text-white/50 mb-6">Створіть свою першу команду мрії та збережіть її!</p>
            <Link href="/dream-team" className="px-6 py-3 bg-[#ee2e24] text-white font-bold rounded-lg hover:bg-red-600 transition-colors">
              Створити команду
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {teams.map(team => (
              <div key={team.id} className="bg-[#0d1721] border border-white/10 rounded-xl p-6 relative group hover:border-white/20 transition-colors">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-white">{team.name}</h2>
                    <p className="text-sm text-white/50 font-bold tracking-wider uppercase mt-1">Схема: {team.formation}</p>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="text-right">
                      <p className="text-xs text-white/50 uppercase font-bold tracking-widest">Бюджет</p>
                      <p className="text-lg font-black text-green-400">
                        {team.budget >= 9000000 ? "∞" : team.budget >= 1000 ? `${(team.budget/1000).toFixed(1)}M` : `${team.budget}K`}
                      </p>
                    </div>
                    <DeleteTeamButton teamId={team.id} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2 border-b border-white/5 pb-2">Стартовий склад</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {team.picks.filter(p => !p.isBench).map(pick => (
                      <div key={pick.id} className="flex items-center gap-3 bg-white/5 p-2 rounded">
                        <div className="w-8 h-8 rounded-full bg-[#0d1721] overflow-hidden flex items-center justify-center border border-white/10">
                          {pick.player.image ? (
                            <SportImage src={pick.player.image} alt={pick.player.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-white/30" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{pick.player.name}</p>
                          <p className="text-[10px] text-white/50 truncate">{pick.player.team?.name || "Вільний агент"}</p>
                        </div>
                        {pick.isCaptain && <div className="text-[10px] font-black text-black bg-yellow-400 px-1 rounded">C</div>}
                        {pick.isViceCaptain && <div className="text-[10px] font-black text-black bg-white/80 px-1 rounded">V</div>}
                      </div>
                    ))}
                  </div>

                  {team.picks.some(p => p.isBench) && (
                    <>
                      <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2 mt-4 border-b border-white/5 pb-2">Лава запасних</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {team.picks.filter(p => p.isBench).map(pick => (
                          <div key={pick.id} className="flex items-center gap-3 bg-white/5 p-2 rounded opacity-70">
                            <div className="w-8 h-8 rounded-full bg-[#0d1721] overflow-hidden flex items-center justify-center border border-white/10">
                              {pick.player.image ? (
                                <SportImage src={pick.player.image} alt={pick.player.name} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-4 h-4 text-white/30" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-white truncate">{pick.player.name}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


