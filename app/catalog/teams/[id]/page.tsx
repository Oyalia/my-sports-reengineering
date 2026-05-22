import { getTeamById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Users,
  MapPin,
  Building2,
  Calendar,
  Globe,
  ChevronLeft,
  UserCircle2,
  Shirt,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getTeamById(id);
  if (!result.success || !result.data) return { title: "Команда не знайдена" };
  return { title: `${result.data.name} — Команда` };
}

const POSITION_LABELS: Record<string, { label: string; color: string }> = {
  GOALKEEPER: { label: "ВАР", color: "#f59e0b" },
  DEFENDER: { label: "ЗАХ", color: "#3b82f6" },
  MIDFIELDER: { label: "ПІВ", color: "#10b981" },
  FORWARD: { label: "НАП", color: "#ee2e24" },
  UNKNOWN: { label: "???", color: "#6b7280" },
};

export default async function TeamDetailPage({ params }: Props) {
  const { id } = await params;
  const result = await getTeamById(id);

  if (!result.success || !result.data) notFound();

  const team = result.data;
  const coaches = team.coaches ?? [];
  const players = team.players ?? [];
  const leagues = team.leagues ?? [];

  // Group players by position
  const grouped: Record<string, typeof players> = {};
  for (const p of players) {
    const pos = p.position ?? "UNKNOWN";
    if (!grouped[pos]) grouped[pos] = [];
    grouped[pos].push(p);
  }
  const positionOrder = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD", "UNKNOWN"];

  return (
    <div className="space-y-8">
      {/* Back */}
      <Link
        href="/catalog/teams"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" />
        Усі команди
      </Link>

      {/* Hero */}
      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-5xl flex-shrink-0">
          {team.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={team.logo}
              alt={team.name}
              className="w-16 h-16 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            "⚽"
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {team.shortName && (
              <span className="badge-live">{team.shortName}</span>
            )}
            {leagues.map((l) => (
              <Link key={l.id} href={`/catalog/leagues/${l.id}`} className="no-underline">
                <span className="stat-chip text-xs hover:border-white/30 transition-colors">
                  {l.name}
                </span>
              </Link>
            ))}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
            {team.name}
          </h1>

          <div className="flex flex-wrap gap-2 mt-3">
            {team.city && (
              <span className="stat-chip flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {team.city}
              </span>
            )}
            {team.stadium && (
              <span className="stat-chip flex items-center gap-1">
                <Building2 className="h-3 w-3" /> {team.stadium}
              </span>
            )}
            {team.foundedYear && (
              <span className="stat-chip flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {team.foundedYear}
              </span>
            )}
            {team.website && (
              <a
                href={team.website}
                target="_blank"
                rel="noopener noreferrer"
                className="stat-chip flex items-center gap-1 no-underline hover:border-white/30 transition-colors"
              >
                <Globe className="h-3 w-3" /> Офіційний сайт
              </a>
            )}
          </div>

          {team.description && (
            <p className="text-white/40 text-sm mt-3 max-w-xl leading-relaxed">
              {team.description}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Players list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <Shirt className="h-4 w-4 text-[#ee2e24]" />
            <h2 className="text-white font-bold text-lg">Склад</h2>
            <span className="text-white/30 text-sm">({players.length} гравців)</span>
          </div>

          {positionOrder.map((pos) => {
            const group = grouped[pos];
            if (!group || group.length === 0) return null;
            const meta = POSITION_LABELS[pos] ?? { label: pos, color: "#6b7280" };

            return (
              <div key={pos} className="space-y-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-1 h-4 rounded-full"
                    style={{ background: meta.color }}
                  />
                  <span className="text-xs font-bold tracking-widest uppercase" style={{ color: meta.color }}>
                    {pos === "GOALKEEPER" ? "Воротарі" :
                      pos === "DEFENDER" ? "Захисники" :
                      pos === "MIDFIELDER" ? "Півзахисники" :
                      pos === "FORWARD" ? "Нападники" : "Інші"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.map((player) => (
                    <Link
                      key={player.id}
                      href={`/catalog/teams/${team.id}/players/${player.id}`}
                      className="glass-card px-4 py-3 flex items-center gap-3 no-underline"
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                        style={{ background: `${meta.color}22`, color: meta.color }}
                      >
                        {player.shirtNumber ?? "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{player.name}</p>
                        {player.nationality && (
                          <p className="text-white/30 text-xs">{player.nationality}</p>
                        )}
                      </div>
                      {player.marketValue && (
                        <span className="text-xs text-white/25 font-medium flex-shrink-0">
                          €{(player.marketValue / 1000).toFixed(1)}M
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right sidebar: coaches + standings */}
        <div className="space-y-6">
          {/* Coaches */}
          {coaches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <UserCircle2 className="h-4 w-4 text-white/40" />
                <h2 className="text-white font-bold text-lg">Тренерський штаб</h2>
              </div>
              <div className="space-y-2">
                {coaches.map((coach) => (
                  <div key={coach.id} className="glass-card p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                      {coach.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={coach.image}
                          alt={coach.name}
                          className="w-8 h-8 rounded-lg object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        "👔"
                      )}
                    </div>
                    <div>
                      <p className="text-white text-sm font-bold">{coach.name}</p>
                      {coach.nationality && (
                        <p className="text-white/35 text-xs">{coach.nationality}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Standings */}
          {team.standings && team.standings.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#ee2e24]" />
                <h2 className="text-white font-bold text-lg">Позиція в лізі</h2>
              </div>
              <div className="space-y-2">
                {team.standings.map((s) => (
                  <div key={s.id} className="glass-card p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-white/50 text-xs">
                        {s.season?.league?.name ?? "Ліга"} — {s.season?.name ?? ""}
                      </span>
                      <span className="text-2xl font-black text-white">
                        #{s.position}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-center">
                      {[
                        { label: "І", value: s.played },
                        { label: "В", value: s.won },
                        { label: "Н", value: s.drawn },
                        { label: "О", value: s.points },
                      ].map(({ label, value }) => (
                        <div key={label} className="bg-white/5 rounded-lg py-1.5">
                          <div className="text-white text-sm font-bold">{value}</div>
                          <div className="text-white/30 text-xs">{label}</div>
                        </div>
                      ))}
                    </div>
                    {s.form && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-white/30 text-xs">Форма:</span>
                        {s.form.split("").map((char, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{
                              background:
                                char === "W" ? "#10b981" :
                                char === "D" ? "#f59e0b" :
                                "#ee2e24",
                              color: "white",
                            }}
                          >
                            {char === "W" ? "В" : char === "D" ? "Н" : "П"}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
