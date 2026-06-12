import { getPlayerById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft, Shirt, MapPin, Calendar, Ruler, Weight, TrendingUp, Target,
  Star, Activity, Shield, Zap, Clock, Award, BarChart3, History, ArrowRightLeft, Newspaper, Stethoscope
} from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";
import { FavoriteButton } from "@/components/catalog/FavoriteButton";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { Badge } from "@/components/ui/badge";
import { SportIcon } from "@/components/catalog/SportIcon";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { PlayerRadarChart } from "@/components/charts/PlayerRadarChart";
import { PlayerValueChart } from "@/components/charts/PlayerValueChart";
interface Props {
  params: Promise<{ id: string; playerId: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { playerId } = await params;
  const result = await getPlayerById(playerId);
  if (!result.success || !result.data) return { title: "Гравець не знайдений" };
  return {
    title: `${result.data.name} | Профіль гравця`,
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
  FORWARD: { label: "НАП", labelFull: "Нападник", color: "#ee2e24", emoji: "🎯" },
  UNKNOWN: { label: "???", labelFull: "Універсал", color: "#6b7280", emoji: "⭐" },
};

export default async function PlayerProfilePage({ params, searchParams }: Props) {
  const { id: teamId, playerId } = await params;
  const sp = await searchParams;
  const currentTab = sp?.tab || "profile";

  const result = await getPlayerById(playerId);

  if (!result.success || !result.data) notFound();

  const player = result.data;
  
  if (player.slug && playerId !== player.slug) {
    const { redirect } = await import("next/navigation");
    redirect(`/catalog/teams/${player.team?.slug || teamId}/players/${player.slug}`);
  }
  // Extended Data (from JSON)
  const ext = player.extendedData as any;
  const isBasketball = player.team?.leagues?.[0]?.sportType === "BASKETBALL";
  const isHockey = player.team?.leagues?.[0]?.sportType === "HOCKEY";
  const isTennis = player.team?.leagues?.[0]?.sportType === "TENNIS";

  const position = POSITION_META[player.position ?? "UNKNOWN"] ?? POSITION_META["UNKNOWN"];

  const detailedAttributes = ext?.detailedAttributes;
  const positionSuitability = ext?.positionSuitability;
  const careerStats = ext?.careerStats ?? [];
  const transferHistory = ext?.transfers ?? [];
  const achievements = ext?.achievements ?? [];
  const rating = ext?.overallRating ?? 85; // Default rating if none
  const marketValueHistory = ext?.marketValueHistory ?? [];

  const dbStats = player.stats?.[0] ?? null;
  const careerStatsLatest = careerStats[0] ?? null;

  const currentStats = {
    seasonName: careerStatsLatest?.season || dbStats?.seasonName || "2025/26",
    appearances: careerStatsLatest?.apps ?? dbStats?.appearances ?? 0,
    goals: careerStatsLatest?.goals ?? dbStats?.goals ?? 0,
    assists: careerStatsLatest?.assists ?? dbStats?.assists ?? 0,
    saves: careerStatsLatest?.saves ?? 0,
    penaltySaves: careerStatsLatest?.penaltySaves ?? 0,
    minutesPlayed: dbStats?.minutesPlayed ?? (careerStatsLatest?.apps ? careerStatsLatest.apps * (isBasketball ? 30 : 85) : 0),
    yellowCards: dbStats?.yellowCards ?? Math.floor((careerStatsLatest?.apps || 0) * 0.15),
    redCards: dbStats?.redCards ?? 0,
  };
  
  // Chart calculation
  const maxValue = marketValueHistory.length ? Math.max(...marketValueHistory.map((h: any) => h.value)) : 0;
  
  const chartData = marketValueHistory.map((h: any) => {
    return {
      date: h.date,
      value: h.value,
      formattedValue: h.value >= 1000 ? `€${(h.value / 1000).toFixed(1)}M` : `€${h.value}K`
    };
  });

  return (
    <div className="space-y-8">
      {/* ── Back navigation ────────────────────────────────────────── */}
      <Link
        href={`/catalog/teams/${player.team?.slug || teamId}`}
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
                <span className="text-xl">
                  {player.nationality ? <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-5 h-5" /> : "🌍"}
                </span>
                {player.team?.logo && (
                  <SportImage src={player.team.logo} alt="team" fallback={<SportIcon sportType="FOOTBALL" className="w-4 h-4 text-white/50" />} className="w-6 h-6 object-contain" />
                )}
              </div>
            </div>

            {/* Avatar */}
            <div className="absolute top-10 w-44 h-44 left-1/2 -translate-x-1/2 z-0">
               <PlayerAvatar
                  src={player.image}
                  alt={player.name}
                  seed={player.id}
                  className="w-full h-full object-cover rounded-full"
                  style={{
                    WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                    maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)"
                  }}
                  iconClassName="w-20 h-20"
                />
            </div>

            {/* Bottom Info / Attributes */}
            <div className="mt-auto w-full z-10 flex flex-col items-center pt-2">
              <div className="text-xl font-black text-white uppercase tracking-wider mb-2 text-center w-full truncate border-b border-white/20 pb-1">
                {player.name.split(' ').pop()}
              </div>
              
              {/* Attributes Grid (FUT Style Header) | auto-detect sport by keys */}
              <div className="w-full grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-bold text-white">
                {detailedAttributes ? (
                  Object.entries(detailedAttributes)
                    .filter(([, v]: [string, any]) => typeof v === 'object' && v?.overall)
                    .slice(0, 6)
                    .map(([key, val]: [string, any]) => {
                      const ALL_LABELS: Record<string, string> = {
                        PAC: "ШВД", SHO: "УДР", PAS: "ПАС", DRI: "ДРИ", DEF: "ЗАХ", PHY: "ФІЗ",
                        DIV: "ПІР", HAN: "РУК", KIC: "ВИБ", REF: "РЕФ", SPD: "ШВД", POS: "ПОЗ",
                        SHT: "КИД", FIN: "ФІН", PLY: "ПАС", DEF2: "ЗАХ", REB: "ПІД", ATH: "АТЛ",
                        SKA: "КОВ", PUC: "ШАЙ", GLO: "ЛОВ", BLK: "БЛК",
                        SRV: "ПОД", FOR: "ФОР", BCK: "БЕК", VOL: "ЛЬО", MOV: "РУХ", MEN: "МЕН",
                      };
                      return (
                        <div key={key} className="flex justify-between">
                          <span>{val.overall}</span>
                          <span className="text-white/60 font-normal">{ALL_LABELS[key] ?? key}</span>
                        </div>
                      );
                    })
                ) : (
                  <div className="col-span-2 text-center text-white/40 font-normal">Дані відсутні</div>
                )}
              </div>
            </div>
          </div>

          {/* Player info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center md:items-start sm:gap-4 mb-4">
              <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                {player.name}
              </h1>
              <div className="mt-2 sm:mt-0 pt-2 sm:pt-1">
                <FavoriteButton
                  item={{ id: player.id, type: "player", name: player.name, logo: player.image ?? undefined, teamId: player.team?.id }}
                />
              </div>
            </div>

            {/* Meta chips */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-6">
              <span className="stat-chip flex items-center gap-1 font-bold" style={{ backgroundColor: `${position.color}22`, color: position.color, borderColor: position.color }}>
                {position.labelFull}
              </span>
              {player.team && (
                <Link
                  href={`/catalog/teams/${player.team.slug || player.team.id}`}
                  className="stat-chip text-xs no-underline hover:border-white/30 transition-colors flex items-center gap-1"
                >
                  <SportImage src={player.team.logo} alt={player.team.name} fallback="" className="w-3.5 h-3.5 object-contain" />
                  {player.team.name}
                </Link>
              )}
              {player.nationality && (
                <span className="stat-chip flex items-center gap-1.5">
                  <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-3.5 h-3.5" /> {player.nationality}
                </span>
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

      {/* Tabs Navigation */}
      <div className="flex items-center gap-6 border-b border-white/10 overflow-x-auto scrollbar-none">
        {[
          { id: "profile", label: "Профіль" },
          { id: "news", label: "Новини" },
          { id: "transfers", label: "Трансфери" },
          { id: "injuries", label: "Історія травм" },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/catalog/teams/${player.team?.slug || teamId}/players/${player.slug || playerId}?tab=${t.id}`}
            className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors no-underline ${
              currentTab === t.id
                ? "text-white border-b-2 border-[${position.color}]"
                : "text-white/40 hover:text-white/80 border-b-2 border-transparent"
            }`}
            style={{ borderBottomColor: currentTab === t.id ? position.color : "transparent" }}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {/* PROFILE TAB */}
        {currentTab === "profile" && (
          <div className="space-y-8">      {/* ── Detailed Attributes & Suitability ──────────────────────── */}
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

                  // Universal label maps
                  const ALL_LABELS: Record<string, string> = {
                    PAC: "Швидкість", SHO: "Удари", PAS: "Паси", DRI: "Дриблінг", DEF: "Захист", PHY: "Фізика",
                    DIV: "Пірнання", HAN: "Гра руками", KIC: "Вибивання", REF: "Рефлекси", SPD: "Швидкість", POS: "Позиція",
                    SHT: "Кидки", FIN: "Фінішування", PLY: "Гра з м'ячем", DEF2: "Захист", REB: "Підбирання", ATH: "Атлетизм",
                    SKA: "Ковзання", PUC: "Шайба",
                    REF2: "Рефлекси", GLO: "Рукавиці", BLK: "Блокування",
                    SRV: "Подача", FOR: "Форхенд", BCK: "Бекхенд", VOL: "Льот", MOV: "Рух", MEN: "Ментальність",
                  };
                  const label = ALL_LABELS[catKey] ?? catKey;
                  const subStats = Object.entries(catVal).filter(([k]) => k !== 'overall');

                  return (
                    <div key={catKey} className="glass-card p-4 space-y-3 border-t-2" style={{ borderTopColor: position.color }}>
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-black text-base text-white">{label}</span>
                        <span className="text-2xl font-black" style={{ color: position.color }}>{catVal.overall}</span>
                      </div>
                      <div className="space-y-2">
                        {subStats.map(([attrKey, attrVal]: [string, any]) => {
                          const pct = Math.min(100, Math.round((attrVal / 99) * 100));
                          const barColor = attrVal >= 85 ? "#10b981" : attrVal >= 70 ? "#f59e0b" : "#ef4444";
                          
                          const SUBSTAT_LABELS: Record<string, string> = {
                            acceleration: "Прискорення", sprintSpeed: "Ривок", positioning: "Вибір позиції", finishing: "Фінішинг", 
                            shotPower: "Сила удару", longShots: "Дальні удари", volleys: "З лету", penalties: "Пенальті",
                            vision: "Бачення поля", crossing: "Навіси", fkAcc: "Штрафні", shortPass: "Короткий пас", longPass: "Довгий пас", curve: "Підкрутка",
                            agility: "Спритність", balance: "Баланс", reactions: "Реакція", ballControl: "Контроль м'яча", dribbling: "Дриблінг", composure: "Спокій",
                            interceptions: "Перехоплення", headingAcc: "Гра головою", defAwareness: "Обізнаність", standTackle: "Відбір", slideTackle: "Підкат",
                            jumping: "Стрибки", stamina: "Витривалість", strength: "Сила", aggression: "Агресія",
                            diving: "Пірнання", reflexes: "Рефлекси", handling: "Гра руками", oneOnOnes: "Один на один", goalKicks: "Удари від воріт", shortDist: "Короткий розіграш", aerialReach: "Гра на виході", positioningSkill: "Позиціонування", communication: "Комунікація",
                            threePt: "Триочкові", midRange: "Середня дист.", freeThrow: "Штрафні кидки", layups: "Лейапи", dunks: "Данки", postMoves: "Гра в пості",
                            ballHandle: "Володіння м'ячем", passing: "Паси", perimeter: "Периметр", interior: "Під кошиком", helpDef: "Допомога у зах.",
                            offReb: "Підбирання в нап.", defReb: "Підбирання в зах.", speed: "Швидкість", vertical: "Стрибок",
                            gloveHand: "Ловити", blocker: "Блокувати", gloveSave: "Сейв пасткою", pokeSave: "Вибивання", crease: "Площа", rebound: "Відскок", readingGame: "Читання гри",
                            edgework: "Ковзани", wristShot: "Кистьовий", slapShot: "Щелчок", accuracy: "Точність", stickHandling: "Володіння ключкою", passingAcc: "Точність пасу", puckControl: "Контроль шайби",
                            checking: "Сил. прийоми", gapControl: "Контроль дистанції", toughness: "Міцність",
                            firstServe: "1-ша подача", secondServe: "2-га подача", aceAbility: "Ейси", power: "Сила", topspin: "Топспін", slice: "Різаний", downTheLine: "По лінії", netPlay: "Гра біля сітки", dropShot: "Дропшот", smash: "Смеш", footwork: "Робота ніг", clutch: "Рішучість", focus: "Фокус"
                          };
                          
                          const attrLabel = SUBSTAT_LABELS[attrKey] ?? attrKey.replace(/([A-Z])/g, ' $1').trim().toLowerCase();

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

      {/* ── Market Value History (Transfermarkt Style) ──────────────── */}
      {marketValueHistory.length > 0 && (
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
                  €{(marketValueHistory[marketValueHistory.length - 1].value / 1000).toFixed(1)}M
                </div>
              </div>
              <div>
                <div className="text-white/40 text-sm mb-1">Максимальна вартість:</div>
                <div className="text-xl font-bold text-white">
                  €{(maxValue / 1000).toFixed(1)}M
                </div>
                <div className="text-xs text-white/30 mt-1">
                  {marketValueHistory.find((h: any) => h.value === maxValue)?.date}
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-2 relative h-[180px] w-full flex items-end">
              <PlayerValueChart data={chartData} color="#10b981" />
            </div>
          </div>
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
            <div className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(4,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 text-xs font-bold text-white/30 uppercase tracking-wider">
              <span>Сезон</span>
              <span>Клуб</span>
              <span>Турнір</span>
              <span className="text-center">Матчі</span>
              <span className="text-center">{player.position === "GOALKEEPER" ? (isHockey ? "Сейви" : "Сейви") : isBasketball ? "Очки" : isHockey ? "Голи" : isTennis ? "Перемоги" : "Голи"}</span>
              <span className="text-center">{player.position === "GOALKEEPER" ? (isHockey ? "Очки" : "Відб. пен.") : isBasketball ? "Підбирання" : isHockey ? "Асисти" : isTennis ? "Поразки" : "Асисти"}</span>
              <span className="text-center">Оцінка</span>
            </div>

            {careerStats.map((s: any, idx: number) => (
              <div key={idx} className="grid grid-cols-[5rem_1.5fr_1.5fr_repeat(4,1fr)] gap-x-2 px-5 py-3 border-b border-white/5 last:border-0 text-sm items-center hover:bg-white/5 transition-colors">
                <span className="font-bold text-white/70">{s.season}</span>
                <span className="text-white font-medium">{s.club}</span>
                <span className="text-white/50 text-xs">{s.competition}</span>
                <span className="text-center text-white/80">{s.apps}</span>
                <span className="text-center font-bold text-[#ee2e24]">
                  {player.position === "GOALKEEPER" ? (s.saves ?? 0) : isBasketball ? (s.points ?? s.goals ?? 0) : (s.goals ?? 0)}
                </span>
                <span className="text-center font-bold text-[#10b981]">
                  {player.position === "GOALKEEPER" ? (isHockey ? (s.points ?? 0) : (s.penaltySaves ?? 0)) : isBasketball ? (s.rebounds ?? s.assists ?? 0) : (s.assists ?? 0)}
                </span>
                <span className="text-center font-black text-[#3b82f6]">
                  {s.rating ? Number(s.rating).toFixed(2) : "-"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Recent Form + Radar ─────────────────────────────────────── */}
      {currentStats && (
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Recent Form */}
          <div className="lg:col-span-2 glass-card p-5 space-y-4">
            <h2 className="text-white font-bold text-lg flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#ee2e24]" /> Остання форма
            </h2>
            {(() => {
              const form: string[] = ext?.recentForm ?? Array.from({ length: 5 }, () =>
                ["W","W","D","L","W"][Math.floor(Math.random() * 5)]
              );
              const colors: Record<string, string> = { W: "#10b981", D: "#f59e0b", L: "#ef4444" };
              const labels: Record<string, string> = { W: "П", D: "Н", L: "Г" };
              return (
                <div className="flex items-center gap-3">
                  {form.slice(0, 5).map((r: string, i: number) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shadow-lg"
                      style={{ background: `${colors[r]}22`, border: `2px solid ${colors[r]}`, color: colors[r] }}
                    >
                      {labels[r] ?? r}
                    </div>
                  ))}
                </div>
              );
            })()}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-center text-xs">
              <div><div className="text-[#10b981] font-black text-lg">{currentStats.appearances}</div><div className="text-white/30">Матчів</div></div>
              <div><div className="text-[#ee2e24] font-black text-lg">{player.position === "GOALKEEPER" ? (currentStats.saves ?? 0) : (currentStats.goals ?? 0)}</div><div className="text-white/30">{player.position === "GOALKEEPER" ? "Сейвів" : isBasketball ? "Очок" : isHockey ? "Голів" : isTennis ? "Перемог" : "Голів"}</div></div>
              <div><div className="text-[#10b981] font-black text-lg">{player.position === "GOALKEEPER" ? (isHockey ? (careerStatsLatest?.points ?? 0) : (currentStats.penaltySaves ?? 0)) : (currentStats.assists ?? 0)}</div><div className="text-white/30">{player.position === "GOALKEEPER" ? (isHockey ? "Очок" : "Відбиті пен.") : isBasketball ? "Підбирань" : isTennis ? "Поразок" : "Асистів"}</div></div>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="lg:col-span-3 glass-card p-5 space-y-3">
            <h2 className="text-white font-bold text-lg flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#f59e0b]" /> Радар характеристик
            </h2>
            {detailedAttributes ? (() => {
              const cats = Object.entries(detailedAttributes)
                .filter(([, v]: [string, any]) => typeof v === 'object' && v?.overall)
                .slice(0, 6) as [string, any][];
              const ALL_LABELS: Record<string, string> = {
                PAC:"ШВД",SHO:"УДА",PAS:"ПАС",DRI:"ДРИ",DEF:"ЗАХ",PHY:"ФІЗ",
                DIV:"ПІР",HAN:"РУК",KIC:"ВИБ",REF:"РЕФ",SPD:"ШВД",POS:"ПОЗ",
                SHT:"КИД",FIN:"ФІН",PLY:"ГРА",REB:"ПІД",ATH:"АТЛ",SKA:"КОВ",
                PUC:"ШАЙ",GLO:"РУК",BLK:"БЛО",SRV:"ПОД",FOR:"ФОР",BCK:"БЕК",VOL:"ЛЬО",MOV:"РУХ",MEN:"МЕН",
              };
              const radarData = cats.map(([k, v]) => ({
                subject: ALL_LABELS[k] ?? k,
                A: v.overall,
                fullMark: 99
              }));
              return <PlayerRadarChart data={radarData} color={position.color} />;
            })() : <p className="text-white/30 text-sm">Дані відсутні</p>}
          </div>
        </section>
      )}

      {/* ── Current Season DB Stats ──────────────────────────────────── */}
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
            <StatCard icon={<Target className="h-4 w-4" />} label={player.position === "GOALKEEPER" ? "Сейвів" : isBasketball ? "Очок" : isHockey ? "Голів" : isTennis ? "Перемог" : "Голів"} value={player.position === "GOALKEEPER" ? currentStats.saves : currentStats.goals} color="#ee2e24" highlight />
            <StatCard icon={<Zap className="h-4 w-4" />} label={player.position === "GOALKEEPER" ? (isHockey ? "Очок" : "Відбиті пен.") : isBasketball ? "Підбирань" : isTennis ? "Поразок" : "Асистів"} value={player.position === "GOALKEEPER" ? (isHockey ? careerStatsLatest?.points : currentStats.penaltySaves) : currentStats.assists} color="#10b981" />
            {!isTennis && <StatCard icon={<Clock className="h-4 w-4" />} label="Хвилин" value={currentStats.minutesPlayed} color="#8b5cf6" />}
            {isBasketball ? (
              <>
                <StatCard icon={<Award className="h-4 w-4" />} label="Асистів" value={careerStatsLatest?.assists ?? currentStats.assists} color="#f59e0b" />
                <StatCard icon={<Shield className="h-4 w-4" />} label="Перехоплень" value={careerStatsLatest?.steals ?? 0} color="#ef4444" />
              </>
            ) : isHockey ? (
              <>
                <StatCard icon={<Award className="h-4 w-4" />} label="Очок" value={careerStatsLatest?.points ?? 0} color="#f59e0b" />
                <StatCard icon={<Shield className="h-4 w-4" />} label="Відсот. Сейвів" value={careerStatsLatest?.savePct ? `${(careerStatsLatest.savePct * 100).toFixed(1)}%` : "-"} color="#ef4444" />
              </>
            ) : isTennis ? (
              <>
                <StatCard icon={<Award className="h-4 w-4" />} label="Турнірів" value={currentStats.appearances > 0 ? Math.ceil(currentStats.appearances / 5) : 0} color="#f59e0b" />
              </>
            ) : (
              <>
                <StatCard icon={<Award className="h-4 w-4" />} label="Жовтих" value={currentStats.yellowCards} color="#f59e0b" />
                <StatCard icon={<Shield className="h-4 w-4" />} label="Червоних" value={currentStats.redCards} color="#ef4444" />
              </>
            )}
          </div>
        </section>
      )}
      </div>
      )}

      {/* NEWS TAB */}
      {currentTab === "news" && (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/5 min-h-[300px]">
          <Newspaper className="h-12 w-12 text-white/20 mb-4" />
          <h3 className="text-white font-bold text-lg mb-2">Останні новини про гравця</h3>
          <p className="text-white/40 text-sm max-w-sm">Цей розділ наразі порожній. Новини з'являться автоматично.</p>
        </div>
      )}

      {/* TRANSFERS TAB */}
      {currentTab === "transfers" && (() => {
        const transfers: any[] = ext?.transfers ?? [];
        const TYPE_LABELS: Record<string, { label: string; color: string; bg: string }> = {
          transfer: { label: "Трансфер", color: "#3b82f6", bg: "#3b82f620" },
          loan:     { label: "Оренда",   color: "#f59e0b", bg: "#f59e0b20" },
          free:     { label: "Без компенсації", color: "#10b981", bg: "#10b98120" },
          renewal:  { label: "Продовження", color: "#8b5cf6", bg: "#8b5cf620" },
        };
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
                {transfers.map((tr: any, i: number) => {
                  const meta = TYPE_LABELS[tr.type] ?? TYPE_LABELS.transfer;
                  return (
                    <div key={i} className="grid grid-cols-[5rem_1fr_1fr_1fr_auto] gap-4 px-5 py-4 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors">
                      <div>
                        <div className="font-bold text-white text-sm">{tr.season}</div>
                        <div className="text-xs text-white/30">{tr.date}</div>
                      </div>
                      <div className="text-white/60 text-sm font-medium truncate">{tr.from}</div>
                      <div className="text-white text-sm font-bold truncate">{tr.to}</div>
                      <div className={`text-sm font-black ${tr.fee?.startsWith('€') ? 'text-[#10b981]' : 'text-white/50'}`}>{tr.fee}</div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                            style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.color}40` }}>
                        {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* INJURIES TAB */}
      {currentTab === "injuries" && (() => {
        const injuries: any[] = ext?.injuries ?? [];
        const activeInj = injuries.filter((inj: any) => inj.status === 'active');
        const recoveredInj = injuries.filter((inj: any) => inj.status !== 'active');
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
                {/* Active injury banner */}
                {activeInj.length > 0 && (
                  <div className="rounded-2xl border border-[#ee2e24]/30 bg-[#ee2e24]/10 p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#ee2e24]/20 border border-[#ee2e24]/30 flex items-center justify-center flex-shrink-0">
                      <Stethoscope className="h-5 w-5 text-[#ee2e24]" />
                    </div>
                    <div>
                      <div className="text-[#ee2e24] font-black text-sm uppercase tracking-wider">Наразі травмований</div>
                      <div className="text-white font-bold">{activeInj[0].type}</div>
                      <div className="text-white/50 text-xs">Орієнтовно {activeInj[0].durationDays} днів відновлення</div>
                    </div>
                  </div>
                )}

                {/* Injury history table */}
                <div className="glass-card overflow-hidden">
                  <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold text-white/30 uppercase tracking-wider">
                    <span>Травма</span><span>Дата</span><span>Тривалість</span><span>Статус</span>
                  </div>
                  {injuries.map((inj: any, i: number) => (
                    <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-4 border-b border-white/5 last:border-0 items-center hover:bg-white/5 transition-colors">
                      <div>
                        <div className="text-white text-sm font-bold">{inj.type}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: inj.severityColor ?? '#6b7280' }} />
                          <span className="text-xs" style={{ color: inj.severityColor ?? '#6b7280' }}>
                            {{ low: 'Легка', medium: 'Середня', high: 'Важка', critical: 'Критична' }[inj.severity as string] ?? inj.severity}
                          </span>
                        </div>
                      </div>
                      <div className="text-white/40 text-xs whitespace-nowrap">{inj.date}</div>
                      <div className="text-white/60 text-sm font-medium whitespace-nowrap">{inj.durationDays} дн.</div>
                      <div>
                        {inj.status === 'active' ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#ee2e24]/20 text-[#ee2e24] border border-[#ee2e24]/30">Активна</span>
                        ) : (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20">Вилікувано</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary stats */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Всього травм", value: injuries.length, color: "#ee2e24" },
                    { label: "Критичних", value: injuries.filter((inj: any) => inj.severity === 'critical' || inj.severity === 'high').length, color: "#7c3aed" },
                    { label: "Днів пропущено", value: injuries.reduce((sum: number, inj: any) => sum + (inj.durationDays || 0), 0), color: "#f59e0b" },
                  ].map(st => (
                    <div key={st.label} className="glass-card p-4 text-center">
                      <div className="text-2xl font-black" style={{ color: st.color }}>{st.value}</div>
                      <div className="text-white/40 text-xs mt-1">{st.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, highlight = false }: { icon: React.ReactNode; label: string; value: number | string; color: string; highlight?: boolean }) {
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

