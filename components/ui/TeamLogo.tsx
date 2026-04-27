"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Award } from "lucide-react";

// Known logos from worldvectorlogo.com
const LOGO_MAP: Record<string, string> = {
  // Clubs
  "real-madrid": "/logos/real-madrid.svg",
  barcelona: "/logos/barcelona.svg",
  "manchester-city": "/logos/manchester-city.svg",
  "man-city": "/logos/manchester-city.svg",
  liverpool: "/logos/liverpool.svg",
  arsenal: "/logos/arsenal.svg",
  shakhtar: "/logos/shakhtar.svg",
  // Competitions
  "champions-league": "/logos/champions-league.svg",
  ucl: "/logos/champions-league.svg",
  "premier-league": "/logos/premier-league.svg",
  apl: "/logos/premier-league.svg",
};

// Fallback colored initials
function getTeamColor(teamId: string): string {
  const colors: Record<string, string> = {
    "real-madrid": "#00529F",
    barcelona: "#A50044",
    "manchester-city": "#6CABDD",
    "man-city": "#6CABDD",
    liverpool: "#C8102E",
    arsenal: "#EF0107",
    shakhtar: "#F07814",
    dynamo: "#003DA5",
    "borussia-dortmund": "#FDE100",
    bvb: "#FDE100",
    inter: "#003DA5",
    psg: "#004170",
    "atletico-madrid": "#CE3524",
    juventus: "#000000",
    "rb-leipzig": "#DD0741",
    villarreal: "#FFCD00",
    metalyst: "#D4A017",
    vorskla: "#228B22",
  };
  return colors[teamId] ?? "#555";
}

interface TeamLogoProps {
  teamId: string;
  teamName: string;
  size?: number;
  className?: string;
}

export function TeamLogo({ teamId, teamName, size = 28, className }: TeamLogoProps) {
  const logoSrc = LOGO_MAP[teamId.toLowerCase()];
  const initial = teamName.charAt(0).toUpperCase();
  const color = getTeamColor(teamId.toLowerCase());

  if (logoSrc) {
    return (
      <div
        className={cn("relative shrink-0 rounded-full overflow-hidden bg-white", className)}
        style={{ width: size, height: size }}
      >
        <Image
          src={logoSrc}
          alt={teamName}
          fill
          sizes={`${size}px`}
          className="object-contain p-0.5"
        />
      </div>
    );
  }

  // Fallback: colored initial circle
  return (
    <div
      className={cn(
        "shrink-0 rounded-full flex items-center justify-center text-white font-bold",
        className
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: size * 0.4,
      }}
      title={teamName}
    >
      {initial}
    </div>
  );
}

// ─── League Logo ───────────────────────────────────────────────
interface LeagueLogoProps {
  leagueId: string;
  leagueName: string;
  size?: number;
  className?: string;
}

export function LeagueLogo({ leagueId, leagueName, size = 20, className }: LeagueLogoProps) {
  const logoSrc = LOGO_MAP[leagueId.toLowerCase()];

  if (logoSrc) {
    return (
      <div
        className={cn("relative shrink-0", className)}
        style={{ width: size, height: size }}
      >
        <Image
          src={logoSrc}
          alt={leagueName}
          fill
          sizes={`${size}px`}
          className="object-contain"
        />
      </div>
    );
  }

  return (
    <Award className={cn("shrink-0 text-foreground/40", className)} style={{ width: size, height: size }} />
  );
}
