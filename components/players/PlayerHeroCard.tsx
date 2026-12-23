import Link from "next/link";
import { Award, Ruler, TrendingUp, Weight } from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";
import { FavoriteButton } from "@/components/catalog/FavoriteButton";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";
import { SportIcon } from "@/components/catalog/SportIcon";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import {
  ATTR_SHORT_LABELS,
  type PlayerAttributeGroup,
  type PositionMeta,
} from "./types";

interface PlayerHeroCardProps {
  player: {
    id: string;
    name: string;
    nationality: string | null;
    image: string | null;
    height: number | null;
    weight: number | null;
    marketValue: number | null;
    bio: string | null;
    team: { id: string; slug: string | null; name: string; logo: string | null } | null;
  };
  position: PositionMeta;
  rating: number;
  detailedAttributes?: Record<string, PlayerAttributeGroup>;
  achievements: readonly string[];
}

export function PlayerHeroCard({
  player,
  position,
  rating,
  detailedAttributes,
  achievements,
}: PlayerHeroCardProps) {
  const topAttrs = detailedAttributes
    ? Object.entries(detailedAttributes)
        .filter(([, v]) => typeof v === "object" && typeof v?.overall === "number")
        .slice(0, 6)
    : [];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/5">
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#00131a",
          backgroundImage:
            "repeating-linear-gradient(315deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 1px, transparent 0, transparent 50%)",
          backgroundSize: "10px 10px",
        }}
      />
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[100px] pointer-events-none opacity-30"
        style={{ backgroundColor: position.color }}
      />

      <div className="relative p-6 sm:p-10 flex flex-col md:flex-row items-center gap-10">
        <div
          className="relative w-64 h-[22rem] rounded-2xl p-4 flex flex-col items-center flex-shrink-0 shadow-2xl transition-transform hover:scale-105"
          style={{
            background: `linear-gradient(135deg, ${position.color} 0%, #000 100%)`,
            border: `1px solid ${position.color}88`,
            boxShadow: `0 20px 50px -10px ${position.color}40`,
          }}
        >
          <div className="w-full flex justify-between items-start z-10 px-1">
            <div className="flex flex-col items-center">
              <span className="text-4xl font-black text-white leading-none">{rating}</span>
              <span className="text-sm font-bold text-white/80">{position.label}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl">
                {player.nationality ? (
                  <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-5 h-5" />
                ) : (
                  "🌍"
                )}
              </span>
              {player.team?.logo && (
                <SportImage
                  src={player.team.logo}
                  alt="team"
                  fallback={<SportIcon sportType="FOOTBALL" className="w-4 h-4 text-white/50" />}
                  className="w-6 h-6 object-contain"
                />
              )}
            </div>
          </div>

          <div className="absolute top-10 w-44 h-44 left-1/2 -translate-x-1/2 z-0">
            <PlayerAvatar
              src={player.image}
              alt={player.name}
              seed={player.id}
              className="w-full h-full object-cover rounded-full"
              style={{
                WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
              }}
              iconClassName="w-20 h-20"
            />
          </div>

          <div className="mt-auto w-full z-10 flex flex-col items-center pt-2">
            <div className="text-xl font-black text-white uppercase tracking-wider mb-2 text-center w-full truncate border-b border-white/20 pb-1">
              {player.name.split(" ").pop()}
            </div>
            <div className="w-full grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-bold text-white">
              {topAttrs.length > 0 ? (
                topAttrs.map(([key, val]) => (
                  <div key={key} className="flex justify-between">
                    <span>{val.overall}</span>
                    <span className="text-white/60 font-normal">
                      {ATTR_SHORT_LABELS[key] ?? key}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center text-white/40 font-normal">
                  Дані відсутні
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center md:items-start sm:gap-4 mb-4">
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {player.name}
            </h1>
            <div className="mt-2 sm:mt-0 pt-2 sm:pt-1">
              <FavoriteButton
                item={{
                  id: player.id,
                  type: "player",
                  name: player.name,
                  logo: player.image ?? undefined,
                  teamId: player.team?.id,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-6">
            <span
              className="stat-chip flex items-center gap-1 font-bold"
              style={{
                backgroundColor: `${position.color}22`,
                color: position.color,
                borderColor: position.color,
              }}
            >
              {position.labelFull}
            </span>
            {player.team && (
              <Link
                href={`/catalog/teams/${player.team.slug || player.team.id}`}
                className="stat-chip text-xs no-underline hover:border-white/30 transition-colors flex items-center gap-1"
              >
                <SportImage
                  src={player.team.logo}
                  alt={player.team.name}
                  fallback=""
                  className="w-3.5 h-3.5 object-contain"
                />
                {player.team.name}
              </Link>
            )}
            {player.nationality && (
              <span className="stat-chip flex items-center gap-1.5">
                <Twemoji emoji={getCountryEmoji(player.nationality)} className="w-3.5 h-3.5" />{" "}
                {player.nationality}
              </span>
            )}
            {player.height && (
              <span className="stat-chip flex items-center gap-1">
                <Ruler className="h-3 w-3" /> {player.height} см
              </span>
            )}
            {player.weight && (
              <span className="stat-chip flex items-center gap-1">
                <Weight className="h-3 w-3" /> {player.weight} кг
              </span>
            )}
            {player.marketValue ? (
              <span className="stat-chip flex items-center gap-1 font-bold text-[#10b981] border-[#10b98133]">
                <TrendingUp className="h-3 w-3" />€
                {player.marketValue >= 1000
                  ? `${(player.marketValue / 1000).toFixed(1)}M`
                  : `${player.marketValue}K`}
              </span>
            ) : null}
          </div>

          <div className="space-y-4">
            {player.bio && (
              <p className="text-white/60 text-sm max-w-xl leading-relaxed">{player.bio}</p>
            )}
            {achievements.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {achievements.map((ach, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 bg-[#f59e0b]/10 border border-[#f59e0b]/20 text-[#f59e0b] px-2.5 py-1 rounded-md text-xs font-bold"
                  >
                    <Award className="h-3 w-3" /> {ach}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
