import type { ReactNode } from "react";
import {
  Activity,
  ArrowRightLeft,
  Award,
  Clock,
  History,
  Newspaper,
  Shield,
  Stethoscope,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { PlayerValueChart } from "@/components/charts/PlayerValueChart";
import type {
  PlayerCareerRow,
  PlayerInjuryRow,
  PlayerMarketValuePoint,
  PlayerTransferRow,
} from "./types";

const TRANSFER_TYPE_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  transfer: { label: "Трансфер", color: "#3b82f6", bg: "#3b82f620" },
  loan: { label: "Оренда", color: "#f59e0b", bg: "#f59e0b20" },
  free: { label: "Без компенсації", color: "#10b981", bg: "#10b98120" },
  renewal: { label: "Продовження", color: "#8b5cf6", bg: "#8b5cf620" },
};

const SEVERITY_LABELS: Record<string, string> = {
  low: "Легка",
  medium: "Середня",
  high: "Важка",
  critical: "Критична",
};

export function PlayerMarketValueSection({
  history,
}: {
  history: readonly PlayerMarketValuePoint[];
}) {
  if (history.length === 0) return null;

  const maxValue = Math.max(...history.map((h) => h.value));
  const chartData = history.map((h) => ({
    date: h.date,
    value: h.value,
    formattedValue: h.value >= 1000 ? `€${(h.value / 1000).toFixed(1)}M` : `€${h.value}K`,
  }));

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-[#10b981]" />
        <h2 className="text-white font-bold text-xl">Історія вартості</h2>
      </div>
      <div className="glass-card p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="flex flex-col justify-center space-y-4">
          <div>
            <div className="text-white/40 text-sm mb-1">Поточна вартість:</div>
            <div className="text-3xl font-black text-[#10b981]">
              €{(history[history.length - 1].value / 1000).toFixed(1)}M
            </div>
          </div>
          <div>
            <div className="text-white/40 text-sm mb-1">Максимальна вартість:</div>
            <div className="text-xl font-bold text-white">€{(maxValue / 1000).toFixed(1)}M</div>
            <div className="text-xs text-white/30 mt-1">
              {history.find((h) => h.value === maxValue)?.date}
            </div>
          </div>
        </div>
        <div className="lg:col-span-2 relative h-[180px] w-full flex items-end">
          <PlayerValueChart data={chartData} color="#10b981" />
        </div>
      </div>
    </section>
  );
}

export function PlayerCareerTable({
  careerStats,
  isGoalkeeper,
  isBasketball,
  isHockey,
  isTennis,
}: {
  careerStats: readonly PlayerCareerRow[];
  isGoalkeeper: boolean;
  isBasketball: boolean;
  isHockey: boolean;
  isTennis: boolean;
}) {
  if (careerStats.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-white/40" />
        <h2 className="text-white font-bold text-xl">Статистика за кар&apos;єру</h2>
      </div>
      <div className="glass-card overflow-hidden">
        <div className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(4,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 text-xs font-bold text-white/30 uppercase tracking-wider">
          <span>Сезон</span>
          <span>Клуб</span>
          <span>Турнір</span>
          <span className="text-center">Матчі</span>
          <span className="text-center">
            {isGoalkeeper ? "Сейви" : isBasketball ? "Очки" : isTennis ? "Перемоги" : "Голи"}
          </span>
          <span className="text-center">
            {isGoalkeeper
              ? isHockey
                ? "Очки"
                : "Відб. пен."
              : isBasketball
              ? "Підбирання"
              : isTennis
              ? "Поразки"
              : "Асисти"}
          </span>
          <span className="text-center">Оцінка</span>
        </div>
        {careerStats.map((s, idx) => (
          <div
            key={idx}
            className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(4,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 last:border-0 text-sm items-center hover:bg-white/5 transition-colors"
          >
            <span className="font-bold text-white/70">{s.season}</span>
            <span className="text-white font-medium">{s.club}</span>
            <span className="text-white/50 text-xs">{s.competition}</span>
            <span className="text-center text-white/80">{s.apps}</span>
            <span className="text-center font-bold text-[#ee2e24]">
              {isGoalkeeper ? (s.saves ?? 0) : isBasketball ? (s.points ?? s.goals ?? 0) : (s.goals ?? 0)}
            </span>
            <span className="text-center font-bold text-[#10b981]">
              {isGoalkeeper
                ? isHockey
                  ? (s.points ?? 0)
                  : (s.penaltySaves ?? 0)
                : isBasketball
                ? (s.rebounds ?? s.assists ?? 0)
                : (s.assists ?? 0)}
            </span>
            <span className="text-center font-black text-[#3b82f6]">
              {s.rating ? Number(s.rating).toFixed(2) : "-"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PlayerTransfersTab({ transfers }: { transfers: readonly PlayerTransferRow[] }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ArrowRightLeft className="h-5 w-5 text-[#3b82f6]" />
        <h2 className="text-white font-bold text-xl">Історія трансферів</h2>
        <span className="text-white/30 text-sm">({transfers.length} переходів)</span>
      </div>
      {transfers.length === 0 ? (
        <div className="glass-card p-10 text-center border-dashed border-2 border-white/5">
          <ArrowRightLeft className="h-10 w-10 text-white/10 mb-3 mx-auto" />
          <p className="text-white/40 text-sm">Трансферна історія відсутня</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="grid grid-cols-[5rem_1fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold text-white/30 uppercase tracking-wider">
            <span>Сезон</span><span>Звідки</span><span>Куди</span><span>Сума</span><span>Тип</span>
          </div>
          {transfers.map((tr, i) => {
            const meta = TRANSFER_TYPE_LABELS[tr.type ?? "transfer"] ?? TRANSFER_TYPE_LABELS.transfer;
            return (
              <div
                key={i}
                className="grid grid-cols-[5rem_1fr_1fr_1fr_auto] gap-4 px-5 py-4 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors"
              >
                <div>
                  <div className="font-bold text-white text-sm">{tr.season}</div>
                  <div className="text-xs text-white/30">{tr.date}</div>
                </div>
                <div className="text-white/60 text-sm font-medium truncate">{tr.from}</div>
                <div className="text-white text-sm font-bold truncate">{tr.to}</div>
                <div className={`text-sm font-black ${tr.fee?.startsWith("€") ? "text-[#10b981]" : "text-white/50"}`}>
                  {tr.fee}
                </div>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                  style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.color}40` }}
                >
                  {meta.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PlayerInjuriesTab({ injuries }: { injuries: readonly PlayerInjuryRow[] }) {
  const activeInj = injuries.filter((inj) => inj.status === "active");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Stethoscope className="h-5 w-5 text-[#ee2e24]" />
        <h2 className="text-white font-bold text-xl">Історія травм</h2>
        <span className="text-white/30 text-sm">({injuries.length} записів)</span>
      </div>
      {injuries.length === 0 ? (
        <div className="glass-card p-10 text-center border-dashed border-2 border-white/5">
          <Stethoscope className="h-10 w-10 text-white/10 mb-3 mx-auto" />
          <p className="text-white/40 text-sm">Гравець не мав серйозних травм</p>
          <p className="text-[#10b981] text-xs font-bold mt-2">✓ Чиста медична карта</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeInj.length > 0 && (
            <div className="rounded-2xl border border-[#ee2e24]/30 bg-[#ee2e24]/10 p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#ee2e24]/20 border border-[#ee2e24]/30 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="h-5 w-5 text-[#ee2e24]" />
              </div>
              <div>
                <div className="text-[#ee2e24] font-black text-sm uppercase tracking-wider">
                  Наразі травмований
                </div>
                <div className="text-white font-bold">{activeInj[0].type}</div>
                <div className="text-white/50 text-xs">
                  Орієнтовно {activeInj[0].durationDays} днів відновлення
                </div>
              </div>
            </div>
          )}

          <div className="glass-card overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold text-white/30 uppercase tracking-wider">
              <span>Травма</span><span>Дата</span><span>Тривалість</span><span>Статус</span>
            </div>
            {injuries.map((inj, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-4 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors"
              >
                <div>
                  <div className="text-white text-sm font-bold">{inj.type}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: inj.severityColor ?? "#6b7280" }}
                    />
                    <span className="text-xs" style={{ color: inj.severityColor ?? "#6b7280" }}>
                      {(inj.severity && SEVERITY_LABELS[inj.severity]) ?? inj.severity}
                    </span>
                  </div>
                </div>
                <div className="text-white/40 text-xs whitespace-nowrap">{inj.date}</div>
                <div className="text-white/60 text-sm font-medium whitespace-nowrap">
                  {inj.durationDays} дн.
                </div>
                <div>
                  {inj.status === "active" ? (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#ee2e24]/20 text-[#ee2e24] border border-[#ee2e24]/30">
                      Активна
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20">
                      Вилікувано
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Всього травм", value: injuries.length, color: "#ee2e24" },
              {
                label: "Критичних",
                value: injuries.filter((inj) => inj.severity === "critical" || inj.severity === "high").length,
                color: "#7c3aed",
              },
              {
                label: "Днів пропущено",
                value: injuries.reduce((sum, inj) => sum + (inj.durationDays || 0), 0),
                color: "#f59e0b",
              },
            ].map((st) => (
              <div key={st.label} className="glass-card p-4 text-center">
                <div className="text-2xl font-black" style={{ color: st.color }}>
                  {st.value}
                </div>
                <div className="text-white/40 text-xs mt-1">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PlayerNewsEmptyTab() {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5 min-h-[300px]">
      <Newspaper className="h-12 w-12 text-white/20 mb-4" />
      <h3 className="text-white font-bold text-lg mb-2">Останні новини про гравця</h3>
      <p className="text-white/40 text-sm max-w-sm">
        Цей розділ наразі порожній. Новини з&apos;являться автоматично.
      </p>
    </div>
  );
}

export function PlayerSeasonStatsGrid({
  seasonName,
  appearances,
  primaryLabel,
  primaryValue,
  secondaryLabel,
  secondaryValue,
  minutesPlayed,
  yellowCards,
  redCards,
  isBasketball,
  isHockey,
  isTennis,
  latestCareer,
}: {
  seasonName: string;
  appearances: number;
  primaryLabel: string;
  primaryValue: number;
  secondaryLabel: string;
  secondaryValue: number;
  minutesPlayed: number;
  yellowCards: number;
  redCards: number;
  isBasketball: boolean;
  isHockey: boolean;
  isTennis: boolean;
  latestCareer: PlayerCareerRow | null;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-[#ee2e24]" />
        <h2 className="text-white font-bold text-xl">
          Поточна форма <span className="text-white/40 text-sm font-normal">— сезон {seasonName}</span>
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={<Activity className="h-4 w-4" />} label="Матчів" value={appearances} color="#3b82f6" />
        <StatCard icon={<Target className="h-4 w-4" />} label={primaryLabel} value={primaryValue} color="#ee2e24" highlight />
        <StatCard icon={<Zap className="h-4 w-4" />} label={secondaryLabel} value={secondaryValue} color="#10b981" />
        {!isTennis && <StatCard icon={<Clock className="h-4 w-4" />} label="Хвилин" value={minutesPlayed} color="#8b5cf6" />}
        {isBasketball ? (
          <>
            <StatCard icon={<Award className="h-4 w-4" />} label="Асистів" value={latestCareer?.assists ?? secondaryValue} color="#f59e0b" />
            <StatCard icon={<Shield className="h-4 w-4" />} label="Перехоплень" value={latestCareer?.steals ?? 0} color="#ef4444" />
          </>
        ) : isHockey ? (
          <>
            <StatCard icon={<Award className="h-4 w-4" />} label="Очок" value={latestCareer?.points ?? 0} color="#f59e0b" />
            <StatCard
              icon={<Shield className="h-4 w-4" />}
              label="Відсот. Сейвів"
              value={latestCareer?.savePct ? `${(latestCareer.savePct * 100).toFixed(1)}%` : "-"}
              color="#ef4444"
            />
          </>
        ) : isTennis ? (
          <StatCard
            icon={<Award className="h-4 w-4" />}
            label="Турнірів"
            value={appearances > 0 ? Math.ceil(appearances / 5) : 0}
            color="#f59e0b"
          />
        ) : (
          <>
            <StatCard icon={<Award className="h-4 w-4" />} label="Жовтих" value={yellowCards} color="#f59e0b" />
            <StatCard icon={<Shield className="h-4 w-4" />} label="Червоних" value={redCards} color="#ef4444" />
          </>
        )}
      </div>
    </section>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  highlight = false,
}: {
  icon: ReactNode;
  label: string;
  value: number | string;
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
