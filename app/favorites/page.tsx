"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { CatalogSidebar, getFavorites, type FavoriteItem, toggleFavorite } from "@/components/catalog/CatalogSidebar";
import { Star, UserCircle2, Shield, HeartOff, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setFavorites(getFavorites());
    setMounted(true);

    const onFavChange = () => setFavorites(getFavorites());
    window.addEventListener("favs-changed", onFavChange);
    return () => window.removeEventListener("favs-changed", onFavChange);
  }, []);

  const handleRemove = (item: FavoriteItem) => {
    toggleFavorite(item);
  };

  const teams = favorites.filter(f => f.type === "team");
  const players = favorites.filter(f => f.type === "player");

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />

      {/* Left decorative stripes */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Right decorative stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex gap-0 relative z-10">
        <CatalogSidebar />

        <main className="flex-1 min-w-0 py-8 lg:pl-8 relative z-10">
          
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Star className="h-8 w-8 text-[#ee2e24] fill-[#ee2e24]" />
              Моє Улюблене
            </h1>
            <p className="text-white/50 mt-2">
              Швидкий доступ до ваших улюблених команд та гравців
            </p>
          </div>

          {!mounted ? (
            <div className="h-40 animate-pulse bg-white/5 rounded-2xl" />
          ) : favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center glass-card relative overflow-hidden">
              <Star className="h-16 w-16 text-white/10 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Немає улюблених</h3>
              <p className="text-white/50 max-w-sm mb-6">
                Ви ще нічого не додали. Перейдіть до каталогу, щоб знайти та додати команди або гравців до улюбленого.
              </p>
              <Link href="/catalog/teams">
                <Button className="bg-[#ee2e24] hover:bg-[#d42820] text-white">Перейти до команд</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_60px_1fr] gap-4 lg:gap-0 relative">
              
              {/* Teams Column */}
              <div className="space-y-4 lg:pr-8">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-400" /> Команди
                  </h2>
                  <span className="text-xs font-bold bg-white/10 text-white/60 px-2 py-0.5 rounded-full">{teams.length}</span>
                </div>
                
                {teams.length === 0 ? (
                  <div className="text-center py-10 border border-white/5 border-dashed rounded-2xl bg-white/[0.01] text-white/30 text-sm">
                    Немає збережених команд
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {teams.map(team => (
                      <div key={team.id} className="glass-card p-4 flex items-center gap-4 group">
                        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 p-2">
                          {team.logo ? (
                            <img src={team.logo} alt={team.name} className="w-full h-full object-contain" />
                          ) : (
                            <Shield className="w-6 h-6 text-white/30" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link href={`/catalog/teams/${team.slug || team.id}`} className="text-white font-bold hover:text-[#ee2e24] transition-colors truncate block">
                            {team.name}
                          </Link>
                          <span className="text-xs text-white/40">Команда</span>
                        </div>
                        <button
                          onClick={() => handleRemove(team)}
                          className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/30 hover:text-[#ee2e24] hover:bg-[#ee2e24]/10 transition-colors opacity-0 group-hover:opacity-100"
                          title="Видалити з улюбленого"
                        >
                          <HeartOff className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Decorative Pattern Div */}
              <div className="hidden lg:block w-full h-full border-x border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] mx-auto"></div>

              {/* Players Column */}
              <div className="space-y-4 lg:pl-8">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <UserCircle2 className="h-5 w-5 text-green-400" /> Гравці
                  </h2>
                  <span className="text-xs font-bold bg-white/10 text-white/60 px-2 py-0.5 rounded-full">{players.length}</span>
                </div>

                {players.length === 0 ? (
                  <div className="text-center py-10 border border-white/5 border-dashed rounded-2xl bg-white/[0.01] text-white/30 text-sm">
                    Немає збережених гравців
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {players.map(player => (
                      <div key={player.id} className="glass-card p-4 flex items-center gap-4 group">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-white/5 to-white/10 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                          <PlayerAvatar
                            src={player.logo}
                            alt={player.name}
                            seed={player.id}
                            className="w-full h-full object-cover"
                            iconClassName="w-6 h-6"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link href={player.teamId ? `/catalog/teams/${player.team?.slug || player.teamId}/players/${player.slug || player.id}` : "#"} className="text-white font-bold hover:text-[#ee2e24] transition-colors truncate block">
                            {player.name}
                          </Link>
                          <span className="text-xs text-white/40">Гравець</span>
                        </div>
                        <button
                          onClick={() => handleRemove(player)}
                          className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/30 hover:text-[#ee2e24] hover:bg-[#ee2e24]/10 transition-colors opacity-0 group-hover:opacity-100"
                          title="Видалити з улюбленого"
                        >
                          <HeartOff className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </main>
      </div>

    </div>
  );
}
