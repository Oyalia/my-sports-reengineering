import { getLeagues, getPlayers } from "@/actions/catalog";
import { SportLeaguesSection } from "@/components/catalog/SportLeaguesSection";
import Link from "next/link";
import { Trophy, Users, ChevronRight, Zap, Star } from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";
import { SportIcon } from "@/components/catalog/SportIcon";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";

export const metadata = {
  title: "Каталог | Ліги, Команди, Гравці | MYSPORTS",
  description: "Всі ліги, команди та гравці: Premier League, NBA, Formula 1 та інші",
};

const SPORT_SECTIONS = [
  { key: "FOOTBALL",   label: "Футбол",    icon: <SportIcon sportType="FOOTBALL" />, color: "#22c55e", desc: "APL, La Liga, UCL, Bundesliga"   },
  { key: "BASKETBALL", label: "Баскетбол", icon: <SportIcon sportType="BASKETBALL" />, color: "#3b82f6", desc: "NBA, EuroLeague"                 },
  { key: "TENNIS",     label: "Теніс",     icon: <SportIcon sportType="TENNIS" />, color: "#f59e0b", desc: "ATP Tour, Wimbledon, US Open"    },
  { key: "HOCKEY",     label: "Хокей",     icon: <SportIcon sportType="HOCKEY" />, color: "#06b6d4", desc: "NHL, KHL, ЧС"                   },
];

export default async function CatalogPage() {
  const leaguesResult = await getLeagues();
  const playersResult = await getPlayers({ pageSize: 8 });

  const leagues = leaguesResult.success ? leaguesResult.data ?? [] : [];
  const players = playersResult.success ? playersResult.data ?? [] : [];

  return (
    <div className="space-y-20">

      {/* ── HERO ───────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl">
        {/* Diagonal stripe pattern (Tailwind docs style) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "#00131a",
            backgroundImage: "repeating-linear-gradient(315deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 1px, transparent 0, transparent 50%)",
            backgroundSize: "12px 12px",
          }}
        />
        {/* Red glow */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#ee2e24]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-blue-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-8 py-16 sm:py-20 text-center space-y-6">
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mt-4">
            Всі ліги.<br />
            <span className="bg-gradient-to-r from-[#ee2e24] to-[#ff6b5b] bg-clip-text text-transparent">
              Один каталог.
            </span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto text-lg">
            Premier League, NBA, ATP Tour, NHL та Formula 1 | вся статистика, склади та результати
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap pt-2">
            <Link href="/catalog/leagues" className="no-underline">
              <button className="px-6 py-3 bg-[#ee2e24] hover:bg-[#d42820] text-white font-bold rounded-xl transition-all hover:shadow-[0_0_30px_rgba(238,46,36,0.4)] flex items-center gap-2">
                <Trophy className="h-4 w-4" /> Переглянути ліги
              </button>
            </Link>
            <Link href="/catalog/teams" className="no-underline">
              <button className="px-6 py-3 bg-white/8 hover:bg-white/12 border border-white/15 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
                <Users className="h-4 w-4" /> Команди
              </button>
            </Link>
            <Link href="/catalog/players" className="no-underline">
              <button className="px-6 py-3 bg-white/8 hover:bg-white/12 border border-white/15 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
                <Users className="h-4 w-4" /> Гравці
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── SPORT GRID ─────────────────────────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/5" />
          <span className="text-xs font-bold text-white/30 uppercase tracking-widest">Категорії</span>
          <div className="h-px flex-1 bg-white/5" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SPORT_SECTIONS.map((s) => (
            <Link
              key={s.key}
              href={`/catalog/leagues`}
              className="no-underline group"
            >
              <div
                className="relative overflow-hidden rounded-2xl p-5 flex flex-col gap-3 border transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: `linear-gradient(135deg, ${s.color}12 0%, ${s.color}06 100%)`,
                  borderColor: `${s.color}22`,
                }}
              >
                {/* Micro dot pattern inside card */}
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                />
                <span className="text-3xl relative w-8 h-8 flex items-center justify-center text-white/80">{s.icon}</span>
                <div className="relative">
                  <p className="text-white font-bold text-sm">{s.label}</p>
                  <p className="text-white/35 text-xs mt-0.5 leading-tight">{s.desc}</p>
                </div>
                <ChevronRight
                  className="h-4 w-4 absolute top-4 right-4 transition-transform group-hover:translate-x-0.5"
                  style={{ color: `${s.color}80` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── LEAGUES CAROUSEL ───────────────────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#ee2e24]" />
            <h2 className="text-xl font-black text-white">Ліги</h2>
          </div>
        </div>
        <SportLeaguesSection leagues={leagues} />
      </section>

      {/* ── FEATURED PLAYERS ───────────────────────────────────────── */}
      {players.length > 0 && (
        <section className="space-y-5">
          {/* Section header with diagonal pattern strip */}
          <div className="relative overflow-hidden rounded-2xl">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "repeating-linear-gradient(315deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 1px, transparent 0, transparent 50%)",
                backgroundSize: "10px 10px",
                backgroundColor: "rgba(255,255,255,0.02)",
              }}
            />
            <div className="relative px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-[#f59e0b]" />
                <h2 className="text-xl font-black text-white">Зірки</h2>
                <span className="text-white/30 text-sm font-normal">— найкращі гравці каталогу</span>
              </div>
              <Link href="/catalog/teams" className="no-underline text-sm text-[#ee2e24] hover:text-[#ff5549] font-semibold flex items-center gap-1 transition-colors">
                Всі <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {players.map((player) => {
              const posColor: Record<string, string> = {
                GOALKEEPER: "#f59e0b", DEFENDER: "#3b82f6",
                MIDFIELDER: "#10b981", FORWARD: "#ee2e24", UNKNOWN: "#6b7280",
              };
              const color = posColor[player.position ?? "UNKNOWN"] ?? "#6b7280";
              return (
                <div key={player.id} className="glass-card p-4 flex flex-col gap-3">
                  {/* Avatar */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black flex-shrink-0"
                      style={{ background: `${color}22`, border: `1px solid ${color}44` }}
                    >
                      {player.shirtNumber ?? "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-bold truncate flex items-center gap-1.5">
                        {player.nationality && (
                          <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-3.5 h-3.5 flex-shrink-0" />
                        )}
                        <span className="truncate">{player.name}</span>
                      </p>
                      <p className="text-white/40 text-xs truncate">
                        {player.team?.name ?? "—"}
                      </p>
                    </div>
                  </div>

                  {/* Team logo */}
                  {player.team && (
                    <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                      <SportImage
                        src={player.team.logo}
                        alt={player.team.name}
                        fallback={<SportIcon sportType="FOOTBALL" className="w-4 h-4" />}
                        className="w-4 h-4 object-contain"
                      />
                      <span className="text-white/30 text-xs truncate">{player.team.name}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── BOTTOM CTA ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "repeating-linear-gradient(135deg, rgba(238,46,36,0.06) 0, rgba(238,46,36,0.06) 1px, transparent 0, transparent 50%)",
            backgroundSize: "14px 14px",
            backgroundColor: "rgba(238,46,36,0.04)",
          }}
        />
        <div className="relative border border-[#ee2e24]/20 rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Готовий до аналізу?
          </h2>
          <p className="text-white/50">
            Статистика матчів, склади команд, профілі гравців у реальному часі
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
            <Link href="/catalog/leagues" className="no-underline">
              <button className="px-5 py-2.5 bg-[#ee2e24] text-white font-bold rounded-xl hover:bg-[#d42820] transition-colors text-sm">
                Відкрити каталог
              </button>
            </Link>
            <Link href="/catalog/teams" className="no-underline">
              <button className="px-5 py-2.5 bg-white/8 border border-white/15 text-white font-semibold rounded-xl hover:bg-white/12 transition-colors text-sm">
                Команди →
              </button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
