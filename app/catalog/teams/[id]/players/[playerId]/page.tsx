import { getPlayerById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Shirt,
  MapPin,
  Calendar,
  Ruler,
  Weight,
  TrendingUp,
  Target,
  Star,
  Activity,
  Shield,
  Zap,
  Clock,
  Award,
  BarChart3,
} from "lucide-react";

interface Props {
  params: Promise<{ id: string; playerId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { playerId } = await params;
  const result = await getPlayerById(playerId);
  if (!result.success || !result.data) return { title: "Гравець не знайдений" };
  return {
    title: `${result.data.name} — Профіль гравця`,
    description: `Статистика та профіль гравця ${result.data.name}`,
  };
}

const POSITION_META: Record<
  string,
  { label: string; labelFull: string; color: string; emoji: string }
> = {
  GOALKEEPER: { label: "ВАР", labelFull: "Воротар", color: "#f59e0b", emoji: "🧤" },
  DEFENDER: { label: "ЗАХ", labelFull: "Захисник", color: "#3b82f6", emoji: "🛡️" },
  MIDFIELDER: { label: "ПІВ", labelFull: "Півзахисник", color: "#10b981", emoji: "⚡" },
  FORWARD: { label: "НАП", labelFull: "Нападник", color: "#ee2e24", emoji: "⚽" },
  UNKNOWN: { label: "???", labelFull: "Невідомо", color: "#6b7280", emoji: "❓" },
};

export default async function PlayerProfilePage({ params }: Props) {
  const { id: teamId, playerId } = await params;
  const result = await getPlayerById(playerId);

  if (!result.success || !result.data) notFound();

  const player = result.data;
  const currentStats = player.stats?.[0] ?? null;
  const allStats = player.stats ?? [];
  const position = POSITION_META[player.position ?? "UNKNOWN"] ?? POSITION_META["UNKNOWN"];

  return (
    <div className="space-y-8">
      {/* ── Back navigation ────────────────────────────────────────── */}
      <Link
        href={`/catalog/teams/${teamId}`}
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" />
        Назад до команди
      </Link>

      {/* ── Hero section ───────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl">
        {/* Background gradient by position */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 20% 50%, ${position.color} 0%, transparent 70%)`,
          }}
        />
        <div className="relative glass-card-accent p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar / Shirt number */}
          <div className="relative flex-shrink-0">
            <div
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl flex items-center justify-center text-6xl sm:text-7xl font-black select-none"
              style={{
                background: `linear-gradient(135deg, ${position.color}33 0%, ${position.color}11 100%)`,
                border: `2px solid ${position.color}44`,
              }}
            >
              {player.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={player.image}
                  alt={player.name}
                  className="w-full h-full rounded-3xl object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                position.emoji
              )}
            </div>
            {/* Shirt number badge */}
            {player.shirtNumber != null && (
              <div
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black text-white shadow-lg"
                style={{ background: position.color }}
              >
                {player.shirtNumber}
              </div>
            )}
          </div>

          {/* Player info */}
          <div className="flex-1">
            {/* Position badge */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className="badge-live"
                style={{
                  background: `linear-gradient(135deg, ${position.color}, ${position.color}cc)`,
                }}
              >
                {position.labelFull}
              </span>
              {player.team && (
                <Link
                  href={`/catalog/teams/${player.team.id}`}
                  className="stat-chip text-xs no-underline hover:border-white/30 transition-colors flex items-center gap-1"
                >
                  {player.team.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={player.team.logo}
                      alt={player.team.name}
                      className="w-3.5 h-3.5 object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  {player.team.name}
                </Link>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {player.name}
            </h1>

            {/* Meta chips */}
            <div className="flex flex-wrap gap-2 mt-3">
              {player.nationality && (
                <span className="stat-chip flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {player.nationality}
                </span>
              )}
              {player.birthDate && (
                <span className="stat-chip flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(player.birthDate).toLocaleDateString("uk-UA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}
              {player.height && (
                <span className="stat-chip flex items-center gap-1">
                  <Ruler className="h-3 w-3" />
                  {player.height} см
                </span>
              )}
              {player.weight && (
                <span className="stat-chip flex items-center gap-1">
                  <Weight className="h-3 w-3" />
                  {player.weight} кг
                </span>
              )}
              {player.marketValue && (
                <span
                  className="stat-chip flex items-center gap-1 font-bold"
                  style={{ color: "#10b981", borderColor: "#10b98133" }}
                >
                  <TrendingUp className="h-3 w-3" />€
                  {player.marketValue >= 1000
                    ? `${(player.marketValue / 1000).toFixed(1)}M`
                    : `${player.marketValue}K`}
                </span>
              )}
            </div>

            {/* Bio */}
            {player.bio && (
              <p className="text-white/40 text-sm mt-3 max-w-xl leading-relaxed">{player.bio}</p>
            )}
          </div>

          {/* Shirt icon decoration */}
          <div className="hidden lg:flex items-center justify-center opacity-5">
            <Shirt className="w-32 h-32" style={{ color: position.color }} />
          </div>
        </div>
      </div>

      {/* ── Current season stats ────────────────────────────────────── */}
      {currentStats && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#ee2e24]" />
            <h2 className="text-white font-bold text-lg">
              Статистика{" "}
              <span className="text-white/40 text-sm font-normal">
                — сезон {currentStats.seasonName}
              </span>
            </h2>
          </div>

          {/* Main stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard
              icon={<Activity className="h-4 w-4" />}
              label="Матчів"
              value={currentStats.appearances}
              color="#3b82f6"
            />
            <StatCard
              icon={<Target className="h-4 w-4" />}
              label="Голів"
              value={currentStats.goals}
              color="#ee2e24"
              highlight
            />
            <StatCard
              icon={<Zap className="h-4 w-4" />}
              label="Асистів"
              value={currentStats.assists}
              color="#10b981"
            />
            <StatCard
              icon={<Clock className="h-4 w-4" />}
              label="Хвилин"
              value={currentStats.minutesPlayed}
              color="#8b5cf6"
            />
            <StatCard
              icon={<Award className="h-4 w-4" />}
              label="Жовтих"
              value={currentStats.yellowCards}
              color="#f59e0b"
            />
            <StatCard
              icon={<Shield className="h-4 w-4" />}
              label="Червоних"
              value={currentStats.redCards}
              color="#ef4444"
            />
          </div>

          {/* Advanced stats panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Football metrics */}
            {(currentStats.xG != null ||
              currentStats.xA != null ||
              currentStats.passAccuracy != null ||
              currentStats.cleanSheets != null ||
              currentStats.saves != null) && (
              <div className="glass-card p-5 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <BarChart3 className="h-4 w-4 text-[#ee2e24]" />
                  <h3 className="text-sm font-bold text-white/70 uppercase tracking-widest">
                    Розширена статистика
                  </h3>
                </div>

                <div className="space-y-3">
                  {currentStats.xG != null && (
                    <ProgressStat
                      label="xG (очікувані голи)"
                      value={currentStats.xG}
                      max={10}
                      color="#ee2e24"
                      format={(v) => v.toFixed(2)}
                    />
                  )}
                  {currentStats.xA != null && (
                    <ProgressStat
                      label="xA (очікувані асисти)"
                      value={currentStats.xA}
                      max={10}
                      color="#10b981"
                      format={(v) => v.toFixed(2)}
                    />
                  )}
                  {currentStats.passAccuracy != null && (
                    <ProgressStat
                      label="Точність передач"
                      value={currentStats.passAccuracy}
                      max={100}
                      color="#3b82f6"
                      format={(v) => `${v.toFixed(1)}%`}
                    />
                  )}
                  {currentStats.cleanSheets != null && (
                    <ProgressStat
                      label="Сухі матчі"
                      value={currentStats.cleanSheets}
                      max={38}
                      color="#f59e0b"
                      format={(v) => String(v)}
                    />
                  )}
                  {currentStats.saves != null && (
                    <ProgressStat
                      label="Сейви"
                      value={currentStats.saves}
                      max={120}
                      color="#8b5cf6"
                      format={(v) => String(v)}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Goal contribution */}
            <div className="glass-card p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Star className="h-4 w-4 text-[#f59e0b]" />
                <h3 className="text-sm font-bold text-white/70 uppercase tracking-widest">
                  Внесок у гру
                </h3>
              </div>

              <div className="space-y-4">
                {/* G+A donut-style display */}
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="text-3xl font-black" style={{ color: "#ee2e24" }}>
                      {currentStats.goals}
                    </div>
                    <div className="text-xs text-white/40 mt-0.5">Голів</div>
                  </div>
                  <div className="text-2xl font-black text-white/20">+</div>
                  <div className="text-center">
                    <div className="text-3xl font-black" style={{ color: "#10b981" }}>
                      {currentStats.assists}
                    </div>
                    <div className="text-xs text-white/40 mt-0.5">Асистів</div>
                  </div>
                  <div className="text-2xl font-black text-white/20">=</div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-white">
                      {currentStats.goals + currentStats.assists}
                    </div>
                    <div className="text-xs text-white/40 mt-0.5">G+A</div>
                  </div>
                </div>

                {/* Per 90 minutes */}
                {currentStats.minutesPlayed > 0 && (
                  <div className="pt-3 border-t border-white/5 grid grid-cols-3 gap-2">
                    {[
                      {
                        label: "Голів / 90",
                        value:
                          ((currentStats.goals / currentStats.minutesPlayed) * 90).toFixed(2),
                        color: "#ee2e24",
                      },
                      {
                        label: "Асистів / 90",
                        value:
                          ((currentStats.assists / currentStats.minutesPlayed) * 90).toFixed(2),
                        color: "#10b981",
                      },
                      {
                        label: "G+A / 90",
                        value:
                          (
                            ((currentStats.goals + currentStats.assists) /
                              currentStats.minutesPlayed) *
                            90
                          ).toFixed(2),
                        color: "#8b5cf6",
                      },
                    ].map(({ label, value, color }) => (
                      <div
                        key={label}
                        className="rounded-xl p-2.5 text-center"
                        style={{ background: `${color}11`, border: `1px solid ${color}22` }}
                      >
                        <div className="text-base font-black" style={{ color }}>
                          {value}
                        </div>
                        <div className="text-xs text-white/35 mt-0.5 leading-tight">{label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Season history table ────────────────────────────────────── */}
      {allStats.length > 1 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-white/40" />
            <h2 className="text-white font-bold text-lg">Статистика по сезонах</h2>
          </div>

          <div className="glass-card overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[4rem_repeat(6,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 text-xs font-bold text-white/30 uppercase tracking-wider">
              <span>Сезон</span>
              <span className="text-center">Матчі</span>
              <span className="text-center">Голи</span>
              <span className="text-center">Асисти</span>
              <span className="text-center">G+A</span>
              <span className="text-center">Хв</span>
              <span className="text-center">ЖК/ЧК</span>
            </div>

            {allStats.map((s, idx) => (
              <div
                key={s.id}
                className={`grid grid-cols-[4rem_repeat(6,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 last:border-0 text-sm items-center transition-colors hover:bg-white/5 ${
                  idx === 0 ? "bg-white/[0.02]" : ""
                }`}
              >
                <span className={`font-bold ${idx === 0 ? "text-white" : "text-white/50"}`}>
                  {s.seasonName}
                </span>
                <span className="text-center text-white/60">{s.appearances}</span>
                <span className="text-center font-semibold" style={{ color: s.goals > 0 ? "#ee2e24" : undefined }}>
                  {s.goals}
                </span>
                <span className="text-center font-semibold" style={{ color: s.assists > 0 ? "#10b981" : undefined }}>
                  {s.assists}
                </span>
                <span className="text-center font-bold text-white">
                  {s.goals + s.assists}
                </span>
                <span className="text-center text-white/40">{s.minutesPlayed}</span>
                <span className="text-center text-white/50">
                  <span style={{ color: s.yellowCards > 0 ? "#f59e0b" : undefined }}>
                    {s.yellowCards}
                  </span>
                  /
                  <span style={{ color: s.redCards > 0 ? "#ef4444" : undefined }}>
                    {s.redCards}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── No stats fallback ───────────────────────────────────────── */}
      {allStats.length === 0 && (
        <div className="glass-card p-10 flex flex-col items-center gap-3 text-center">
          <BarChart3 className="h-10 w-10 text-white/10" />
          <p className="text-white/30 text-sm">Статистика для цього гравця поки не доступна</p>
        </div>
      )}
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  color,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="rounded-2xl p-4 flex flex-col gap-2 transition-transform hover:-translate-y-0.5"
      style={{
        background: highlight
          ? `linear-gradient(135deg, ${color}22 0%, ${color}0a 100%)`
          : "rgba(255,255,255,0.04)",
        border: `1px solid ${highlight ? color + "44" : "rgba(255,255,255,0.08)"}`,
      }}
    >
      <div className="flex items-center justify-between">
        <div style={{ color: highlight ? color : "rgba(255,255,255,0.3)" }}>{icon}</div>
      </div>
      <div className="text-2xl font-black" style={{ color: highlight ? color : "white" }}>
        {value}
      </div>
      <div className="text-xs text-white/40 font-medium leading-tight">{label}</div>
    </div>
  );
}

// ─── Progress Stat ────────────────────────────────────────────────────────────
function ProgressStat({
  label,
  value,
  max,
  color,
  format,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  format: (v: number) => string;
}) {
  const pct = Math.min(100, (value / max) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/50">{label}</span>
        <span className="text-sm font-bold" style={{ color }}>
          {format(value)}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
