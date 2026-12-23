"use client";

import { getFormBadgeMeta } from "@/lib/domain/match";
import type { MatchDetailEvent } from "./types";

export function FormBadge({ char }: { char: string }) {
  const { label, bgClass, title } = getFormBadgeMeta(char);
  return (
    <span
      title={title}
      className={`${bgClass} text-white text-[9px] font-black w-5 h-5 rounded-sm flex items-center justify-center`}
    >
      {label}
    </span>
  );
}

export function TimelineEventIcon({ type }: { type: string }) {
  if (type === "GOAL" || type === "PENALTY_SCORED" || type === "OWN_GOAL") {
    const color = type === "OWN_GOAL" ? "#dc0000" : "currentColor";
    return (
      <svg fill={color} viewBox="0 0 20 20" className="w-4 h-4 text-white">
        <path
          fillRule="evenodd"
          d="M17 2.93a9.96 9.96 0 1 0-14.08 14.1A9.96 9.96 0 0 0 17 2.92Zm.41 2.77a8.5 8.5 0 0 1 1.1 3.43L16.66 8.1l.75-2.4Zm-1.37-1.8.37.4-1.11 3.57-1.33.4-3.32-2.41V4.5l3.16-2.2a8.6 8.6 0 0 1 2.22 1.6ZM9.96 1.4c.78-.01 1.55.1 2.3.3l-2.3 1.6-2.3-1.6c.75-.2 1.52-.31 2.3-.3ZM3.9 3.9a8.6 8.6 0 0 1 2.22-1.6l3.16 2.2v1.36l-3.32 2.4-1.32-.4L3.52 4.3l.37-.4ZM2.52 5.7l.75 2.4-1.85 1.03a8.5 8.5 0 0 1 1.1-3.43Zm1.37 10.35-.22-.23H5.7l.65 1.95a8.6 8.6 0 0 1-2.45-1.72Zm2.01-1.6H2.63A8.5 8.5 0 0 1 1.4 10.7l2.75-1.55 1.41.43 1.28 3.91-.95.95Zm6.05 3.89c-1.3.3-2.66.3-3.97 0l-1.01-3.02 1.1-1.1h3.79l1.1 1.1-1.01 3.02Zm-.07-5.44H8.05L6.86 9.25 9.96 7l3.1 2.25-1.18 3.65Zm4.15 3.15a8.6 8.6 0 0 1-2.45 1.72l.66-1.94h2.01l-.22.22Zm-2-1.6-.95-.95 1.27-3.91 1.41-.43 2.76 1.55a8.5 8.5 0 0 1-1.22 3.74h-3.27Z"
        />
      </svg>
    );
  }
  if (type === "YELLOW_CARD") {
    return <div className="w-2.5 h-3.5 bg-[#ffcd00] rounded-sm" />;
  }
  if (type === "RED_CARD") {
    return <div className="w-2.5 h-3.5 bg-[#dc0000] rounded-sm" />;
  }
  if (type === "SECOND_YELLOW" || type === "YELLOW_RED_CARD") {
    return (
      <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="M5.97 0 3.5 2.47v15.06L5.97 20h8.16l2.47-2.47V2.47L14.13 0H5.97Z" fill="#ffcd00" />
        <path fillRule="evenodd" d="M5.97 0 3.5 2.47v15.06L16.6 2.47 14.13 0H5.97Z" fill="#dc0000" />
      </svg>
    );
  }
  if (type === "SUBSTITUTION") {
    return (
      <svg fill="none" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="m18.74 4.21-1.31 3.16a7.84 7.84 0 0 0-14.81-.18l1.28.46a6.47 6.47 0 0 1 12.28.3l-3.24-1.33-.52 1.26 5.36 2.22L20 4.74l-1.26-.53Z" fill="#dc0000" />
        <path fillRule="evenodd" d="M10 16.3a6.47 6.47 0 0 1-6.18-4.58l3.24 1.34.53-1.26-5.37-2.22-.32.77-.2.49-1.7 4.1 1.26.52 1.31-3.15a7.84 7.84 0 0 0 14.81.17l-1.28-.46a6.49 6.49 0 0 1-6.1 4.29Z" fill="#14dc4b" />
      </svg>
    );
  }
  return <span className="text-white/50">•</span>;
}

export function EventBadge({ event }: { event: MatchDetailEvent | null }) {
  if (!event) return null;
  const isGoal = event.type === "GOAL" || event.type === "PENALTY_SCORED";
  const isYellow = event.type === "YELLOW_CARD";
  const isRed = event.type === "RED_CARD";
  const isSub = event.type === "SUBSTITUTION";

  return (
    <div className="flex flex-col items-center justify-center animate-in zoom-in-50 slide-in-from-bottom-4 fade-in duration-300 drop-shadow-2xl">
      {isGoal && (
        <div className="flex items-center gap-1.5 bg-[#10b981] text-white px-3 py-1.5 rounded-full border border-white/20 shadow-[0_0_20px_#10b981]">
          <span className="animate-bounce text-sm">⚽</span>
          <span className="font-black text-[11px] uppercase tracking-wider">Гол!</span>
        </div>
      )}
      {isYellow && (
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
          <div className="w-3 h-4 bg-yellow-400 rounded-sm shadow-[0_0_10px_#facc15] -rotate-12" />
          <span className="font-bold text-[11px] text-white">Жовта</span>
        </div>
      )}
      {isRed && (
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
          <div className="w-3 h-4 bg-red-600 rounded-sm shadow-[0_0_10px_#dc2626] -rotate-12" />
          <span className="font-bold text-[11px] text-white">Червона</span>
        </div>
      )}
      {isSub && (
        <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
          <span className="animate-[spin_3s_linear_infinite] text-xs">🔄</span>
          <span className="font-bold text-[11px] text-white">Заміна</span>
        </div>
      )}
      <div className="mt-1.5 text-[10px] font-bold text-white bg-black/70 px-2 py-0.5 rounded-md truncate max-w-[100px] border border-white/10 backdrop-blur-sm">
        {isSub
          ? event.player2Name
            ? `↑ ${event.player2Name}`
            : event.playerName
          : event.playerName}
      </div>
    </div>
  );
}
