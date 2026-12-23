import { Activity, BarChart3, Target } from "lucide-react";
import { PlayerRadarChart } from "@/components/charts/PlayerRadarChart";
import { getFormBadgeMeta } from "@/lib/domain/match";
import {
  ATTR_FULL_LABELS,
  ATTR_SHORT_LABELS,
  SUBSTAT_LABELS,
  type PlayerAttributeGroup,
} from "./types";

interface PlayerAttributesSectionProps {
  detailedAttributes?: Record<string, PlayerAttributeGroup>;
  positionSuitability?: Record<string, number>;
  positionColor: string;
}

export function PlayerAttributesSection({
  detailedAttributes,
  positionSuitability,
  positionColor,
}: PlayerAttributesSectionProps) {
  if (!detailedAttributes && !positionSuitability) return null;

  return (
    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {detailedAttributes && (
        <div className="xl:col-span-2 space-y-4">
          <h2 className="text-white font-bold text-xl flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#f59e0b]" /> Детальні характеристики
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(detailedAttributes).map(([catKey, catVal]) => {
              if (typeof catVal !== "object" || !catVal?.overall) return null;
              const label = ATTR_FULL_LABELS[catKey] ?? catKey;
              const subStats = Object.entries(catVal).filter(([k]) => k !== "overall");

              return (
                <div
                  key={catKey}
                  className="glass-card p-4 space-y-3 border-t-2"
                  style={{ borderTopColor: positionColor }}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="font-black text-base text-white">{label}</span>
                    <span className="text-2xl font-black" style={{ color: positionColor }}>
                      {catVal.overall}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {subStats.map(([attrKey, attrVal]) => {
                      const pct = Math.min(100, Math.round((attrVal / 99) * 100));
                      const barColor =
                        attrVal >= 85 ? "#10b981" : attrVal >= 70 ? "#f59e0b" : "#ef4444";
                      const attrLabel =
                        SUBSTAT_LABELS[attrKey] ??
                        attrKey.replace(/([A-Z])/g, " $1").trim().toLowerCase();

                      return (
                        <div key={attrKey}>
                          <div className="flex justify-between items-center text-xs mb-1">
                            <span className="text-white/50 capitalize">{attrLabel}</span>
                            <span className="font-bold text-white">{attrVal}</span>
                          </div>
                          <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{ width: `${pct}%`, backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {positionSuitability && (
        <div className="space-y-4">
          <h2 className="text-white font-bold text-xl flex items-center gap-2">
            <Target className="h-5 w-5 text-[#ee2e24]" /> Найкращі позиції
          </h2>
          <div className="glass-card p-5 grid grid-cols-3 gap-3">
            {Object.entries(positionSuitability)
              .sort(([, a], [, b]) => b - a)
              .map(([pos, score]) => {
                const ratingColor =
                  score >= 85 ? "#10b981" : score >= 70 ? "#f59e0b" : "#ef4444";
                return (
                  <div
                    key={pos}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-xl font-black" style={{ color: ratingColor }}>
                      {score}
                    </span>
                    <span className="text-xs font-bold text-white/50">{pos}</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </section>
  );
}

interface PlayerFormAndRadarProps {
  recentForm?: readonly string[];
  detailedAttributes?: Record<string, PlayerAttributeGroup>;
  positionColor: string;
  appearances: number;
  primaryStatLabel: string;
  primaryStatValue: number;
  secondaryStatLabel: string;
  secondaryStatValue: number;
}

const DEFAULT_FORM = ["W", "W", "D", "W", "L"] as const;
const FORM_COLORS: Record<string, string> = {
  W: "#10b981",
  D: "#f59e0b",
  L: "#ef4444",
};

export function PlayerFormAndRadar({
  recentForm,
  detailedAttributes,
  positionColor,
  appearances,
  primaryStatLabel,
  primaryStatValue,
  secondaryStatLabel,
  secondaryStatValue,
}: PlayerFormAndRadarProps) {
  const form = recentForm && recentForm.length > 0 ? recentForm : DEFAULT_FORM;

  const radarData = detailedAttributes
    ? Object.entries(detailedAttributes)
        .filter(([, v]) => typeof v === "object" && typeof v?.overall === "number")
        .slice(0, 6)
        .map(([k, v]) => ({
          subject: ATTR_SHORT_LABELS[k] ?? k,
          A: v.overall,
          fullMark: 99,
        }))
    : [];

  return (
    <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 glass-card p-5 space-y-4">
        <h2 className="text-white font-bold text-lg flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#ee2e24]" /> Остання форма
        </h2>
        <div className="flex items-center gap-3">
          {form.slice(0, 5).map((r, i) => {
            const color = FORM_COLORS[r] ?? "#6b7280";
            const badge = getFormBadgeMeta(r);
            return (
              <div
                key={i}
                title={badge.title}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shadow-lg"
                style={{
                  background: `${color}22`,
                  border: `2px solid ${color}`,
                  color,
                }}
              >
                {badge.label}
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-center text-xs">
          <div>
            <div className="text-[#10b981] font-black text-lg">{appearances}</div>
            <div className="text-white/30">Матчів</div>
          </div>
          <div>
            <div className="text-[#ee2e24] font-black text-lg">{primaryStatValue}</div>
            <div className="text-white/30">{primaryStatLabel}</div>
          </div>
          <div>
            <div className="text-[#10b981] font-black text-lg">{secondaryStatValue}</div>
            <div className="text-white/30">{secondaryStatLabel}</div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 glass-card p-5 space-y-3">
        <h2 className="text-white font-bold text-lg flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#f59e0b]" /> Радар характеристик
        </h2>
        {radarData.length > 0 ? (
          <PlayerRadarChart data={radarData} color={positionColor} />
        ) : (
          <p className="text-white/30 text-sm">Дані відсутні</p>
        )}
      </div>
    </section>
  );
}
