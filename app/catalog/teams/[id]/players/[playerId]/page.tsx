import { getPlayerById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft, Shirt, MapPin, Calendar, Ruler, Weight, TrendingUp, Target,
  Star, Activity, Shield, Zap, Clock, Award, BarChart3, History, ArrowRightLeft,
} from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";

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
  UNKNOWN: { label: "???", labelFull: "Універсал", color: "#6b7280", emoji: "⭐" },
};

export default async function PlayerProfilePage({ params }: Props) {
  const { id: teamId, playerId } = await params;
  const result = await getPlayerById(playerId);

  if (!result.success || !result.data) notFound();

  const player = result.data;
  const currentStats = player.stats?.[0] ?? null;
  const position = POSITION_META[player.position ?? "UNKNOWN"] ?? POSITION_META["UNKNOWN"];

  // Extended Data (from JSON)
  const ext = player.extendedData as any;
  const detailedAttributes = ext?.detailedAttributes;
  const positionSuitability = ext?.positionSuitability;
  const transferHistory = ext?.careerStats?.length ? [] : []; // We generate career stats in fake data
  const careerStats = ext?.careerStats ?? [];
  const achievements = ext?.achievements ?? [];
  const rating = ext?.overallRating ?? 85; // Default rating if none

  return (
    <div className="space-y-8">
      {/* ── Back navigation ────────────────────────────────────────── */}
      <Link
        href={`/catalog/teams/${teamId}`}
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline"
      >
        <ChevronLeft className="h-4 w-4" /> Назад до команди
      </Link>

      {/* ── Hero section / FUT Card Display ────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/5">
        {/* Tailwind Docs Diagonal Grid Pattern */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "#00131a",
            backgroundImage: "repeating-linear-gradient(315deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 1px, transparent 0, transparent 50%)",
            backgroundSize: "10px 10px",
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[100px] pointer-events-none opacity-30" style={{ backgroundColor: position.color }} />

        <div className="relative p-6 sm:p-10 flex flex-col md:flex-row items-center gap-10">
          
          {/* FUT-style Card Component */}
          <div className="relative w-64 h-[22rem] rounded-2xl p-4 flex flex-col items-center flex-shrink-0 shadow-2xl transition-transform hover:scale-105"
               style={{
                 background: `linear-gradient(135deg, ${position.color} 0%, #000 100%)`,
                 border: `1px solid ${position.color}88`,
                 boxShadow: `0 20px 50px -10px ${position.color}40`,
               }}>
            
            {/* Top Info */}
            <div className="w-full flex justify-between items-start z-10 px-1">
              <div className="flex flex-col items-center">
                <span className="text-4xl font-black text-white leading-none">{rating}</span>
                <span className="text-sm font-bold text-white/80">{position.label}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-xl">{player.nationality === 'Україна' ? '🇺🇦' : player.nationality === 'Англія' ? '🏴󠁧󠁢󠁥󠁮󠁧󠁿' : player.nationality === 'Бразилія' ? '🇧🇷' : '🏳️'}</span>
                {player.team?.logo && (
                  <SportImage src={player.team.logo} alt="team" fallback="⚽" className="w-6 h-6 object-contain" />
                )}
              </div>
            </div>

            {/* Avatar */}
            <div className="absolute top-10 w-44 h-44 left-1/2 -translate-x-1/2 z-0">
               <SportImage
                src={player.image}
                alt={player.name}
                fallback={position.emoji}
                className="w-full h-full object-cover rounded-full"
                style={{
                  WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)"
                }}
              />
            </div>

            {/* Bottom Info / Attributes */}
            <div className="mt-auto w-full z-10 flex flex-col items-center pt-2">
              <div className="text-xl font-black text-white uppercase tracking-wider mb-2 text-center w-full truncate border-b border-white/20 pb-1">
                {player.name.split(' ').pop()}
              </div>
              
              {/* Attributes Grid (FUT Style Header) */}
              <div className="w-full grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-bold text-white">
                {detailedAttributes ? (
                  detailedAttributes.PAC ? (
                    <>
                      <div className="flex justify-between"><span>{detailedAttributes.PAC.overall}</span> <span className="text-white/60 font-normal">PAC</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.DRI.overall}</span> <span className="text-white/60 font-normal">DRI</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.SHO.overall}</span> <span className="text-white/60 font-normal">SHO</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.DEF.overall}</span> <span className="text-white/60 font-normal">DEF</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.PAS.overall}</span> <span className="text-white/60 font-normal">PAS</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.PHY.overall}</span> <span className="text-white/60 font-normal">PHY</span></div>
                    </>
                  ) : detailedAttributes.SHT ? (
                    <>
                      <div className="flex justify-between"><span>{detailedAttributes.ATH.overall}</span> <span className="text-white/60 font-normal">ATH</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.PLY.overall}</span> <span className="text-white/60 font-normal">PLY</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.SHT.overall}</span> <span className="text-white/60 font-normal">SHT</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.DEF.overall}</span> <span className="text-white/60 font-normal">DEF</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.FIN.overall}</span> <span className="text-white/60 font-normal">FIN</span></div>
                      <div className="flex justify-between"><span>{detailedAttributes.REB.overall}</span> <span className="text-white/60 font-normal">REB</span></div>
                    </>
                  ) : (
                    <div className="col-span-2 text-center text-white/40 font-normal">Дані атрибутів відсутні</div>
                  )
                ) : (
                  <div className="col-span-2 text-center text-white/40 font-normal">Дані атрибутів відсутні</div>
                )}
              </div>
            </div>
          </div>

          {/* Player info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">
              {player.name}
            </h1>

            {/* Meta chips */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-6">
              <span className="stat-chip flex items-center gap-1 font-bold" style={{ backgroundColor: `${position.color}22`, color: position.color, borderColor: position.color }}>
                {position.labelFull}
              </span>
              {player.team && (
                <Link
                  href={`/catalog/teams/${player.team.id}`}
                  className="stat-chip text-xs no-underline hover:border-white/30 transition-colors flex items-center gap-1"
                >
                  <SportImage src={player.team.logo} alt={player.team.name} fallback="" className="w-3.5 h-3.5 object-contain" />
                  {player.team.name}
                </Link>
              )}
              {player.nationality && (
                <span className="stat-chip flex items-center gap-1"><MapPin className="h-3 w-3" /> {player.nationality}</span>
              )}
              {player.height && (
                <span className="stat-chip flex items-center gap-1"><Ruler className="h-3 w-3" /> {player.height} см</span>
              )}
              {player.weight && (
                <span className="stat-chip flex items-center gap-1"><Weight className="h-3 w-3" /> {player.weight} кг</span>
              )}
              {player.marketValue ? (
                <span className="stat-chip flex items-center gap-1 font-bold text-[#10b981] border-[#10b98133]">
                  <TrendingUp className="h-3 w-3" />€{player.marketValue >= 1000 ? `${(player.marketValue / 1000).toFixed(1)}M` : `${player.marketValue}K`}
                </span>
              ) : null}
            </div>

            {/* Bio & Achievements */}
            <div className="space-y-4">
              {player.bio && (
                <p className="text-white/60 text-sm max-w-xl leading-relaxed">{player.bio}</p>
              )}
              
              {achievements.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {achievements.map((ach: string, i: number) => (
                    <div key={i} className="flex items-center gap-1.5 bg-[#f59e0b]/10 border border-[#f59e0b]/20 text-[#f59e0b] px-2.5 py-1 rounded-md text-xs font-bold">
                      <Award className="h-3 w-3" /> {ach}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Detailed Attributes & Suitability ──────────────────────── */}
      {(detailedAttributes || positionSuitability) && (
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Detailed Attributes */}
          {detailedAttributes && (
            <div className="xl:col-span-2 space-y-4">
              <h2 className="text-white font-bold text-xl flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#f59e0b]" /> Детальні характеристики
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(detailedAttributes).map(([catKey, catVal]: [string, any]) => {
                  if (typeof catVal !== 'object' || !catVal.overall) return null;
                  return (
                    <div key={catKey} className="glass-card p-4 space-y-3 border-t-2" style={{ borderTopColor: position.color }}>
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-black text-lg text-white">{catKey}</span>
                        <span className="text-xl font-black" style={{ color: position.color }}>{catVal.overall}</span>
                      </div>
                      <div className="space-y-1.5">
                        {Object.entries(catVal).filter(([k]) => k !== 'overall').map(([attrKey, attrVal]: [string, any]) => (
                          <div key={attrKey} className="flex justify-between items-center text-sm">
                            <span className="text-white/60 capitalize">{attrKey.replace(/([A-Z])/g, ' $1').trim()}</span>
                            <span className="font-bold text-white">{attrVal}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Position Suitability */}
          {positionSuitability && (
            <div className="space-y-4">
              <h2 className="text-white font-bold text-xl flex items-center gap-2">
                <Target className="h-5 w-5 text-[#ee2e24]" /> Найкращі позиції
              </h2>
              <div className="glass-card p-5 grid grid-cols-3 gap-3">
                {Object.entries(positionSuitability)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([pos, score]) => {
                    const ratingColor = (score as number) >= 85 ? "#10b981" : (score as number) >= 70 ? "#f59e0b" : "#ef4444";
                    return (
                      <div key={pos} className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                        <span className="text-xl font-black" style={{ color: ratingColor }}>{score as number}</span>
                        <span className="text-xs font-bold text-white/50">{pos}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── Transfer History ────────────────────────────────────────── */}
      {transferHistory.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-[#3b82f6]" />
            <h2 className="text-white font-bold text-xl">Історія трансферів</h2>
          </div>
          
          <div className="glass-card overflow-hidden">
            <div className="grid grid-cols-4 px-5 py-3 border-b border-white/5 text-xs font-bold text-white/30 uppercase tracking-wider">
              <span>Сезон / Дата</span>
              <span>Звідки</span>
              <span>Куди</span>
              <span className="text-right">Сума</span>
            </div>
            {transferHistory.map((tr: any, i: number) => (
              <div key={i} className="grid grid-cols-4 px-5 py-4 border-b border-white/5 last:border-0 text-sm items-center hover:bg-white/5 transition-colors">
                <div>
                  <div className="font-bold text-white">{tr.season}</div>
                  <div className="text-xs text-white/40">{tr.date}</div>
                </div>
                <div className="text-white/80 font-medium">{tr.from}</div>
                <div className="text-white font-bold">{tr.to}</div>
                <div className="text-right font-black text-[#10b981]">{tr.fee}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Career Stats (Transfermarkt style) ─────────────────────── */}
      {careerStats.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-white/40" />
            <h2 className="text-white font-bold text-xl">Статистика за кар'єру</h2>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(3,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 text-xs font-bold text-white/30 uppercase tracking-wider">
              <span>Сезон</span>
              <span>Клуб</span>
              <span>Турнір</span>
              <span className="text-center">Матчі</span>
              <span className="text-center">Голи / Очки</span>
              <span className="text-center">Асисти / Підб.</span>
            </div>

            {careerStats.map((s: any, idx: number) => (
              <div key={idx} className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(3,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 last:border-0 text-sm items-center hover:bg-white/5 transition-colors">
                <span className="font-bold text-white/70">{s.season}</span>
                <span className="text-white font-medium">{s.club}</span>
                <span className="text-white/50 text-xs">{s.competition}</span>
                <span className="text-center text-white/80">{s.apps}</span>
                <span className="text-center font-bold text-[#ee2e24]">{s.goals ?? s.points ?? 0}</span>
                <span className="text-center font-bold text-[#10b981]">{s.assists ?? s.rebounds ?? 0}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Current Season Current DB Stats ─────────────────────────── */}
      {currentStats && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#ee2e24]" />
            <h2 className="text-white font-bold text-xl">
              Поточна форма <span className="text-white/40 text-sm font-normal">— сезон {currentStats.seasonName}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard icon={<Activity className="h-4 w-4" />} label="Матчів" value={currentStats.appearances} color="#3b82f6" />
            <StatCard icon={<Target className="h-4 w-4" />} label="Голів/Очок" value={currentStats.goals} color="#ee2e24" highlight />
            <StatCard icon={<Zap className="h-4 w-4" />} label="Асистів" value={currentStats.assists} color="#10b981" />
            <StatCard icon={<Clock className="h-4 w-4" />} label="Хвилин" value={currentStats.minutesPlayed} color="#8b5cf6" />
            <StatCard icon={<Award className="h-4 w-4" />} label="Жовтих" value={currentStats.yellowCards} color="#f59e0b" />
            <StatCard icon={<Shield className="h-4 w-4" />} label="Червоних" value={currentStats.redCards} color="#ef4444" />
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color, highlight = false }: { icon: React.ReactNode; label: string; value: number; color: string; highlight?: boolean }) {
  return (
    <div
      className="rounded-2xl p-4 flex flex-col gap-2 transition-transform hover:-translate-y-0.5"
      style={{
        background: highlight ? `linear-gradient(135deg, ${color}22 0%, ${color}0a 100%)` : "rgba(255,255,255,0.04)",
        border: `1px solid ${highlight ? color + "44" : "rgba(255,255,255,0.08)"}`,
      }}
    >
      <div className="flex items-center justify-between">
        <div style={{ color: highlight ? color : "rgba(255,255,255,0.3)" }}>{icon}</div>
      </div>
      <div className="text-2xl font-black" style={{ color: highlight ? color : "white" }}>{value}</div>
      <div className="text-xs text-white/40 font-medium leading-tight">{label}</div>
    </div>
  );
}
