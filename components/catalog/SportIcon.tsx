import React from "react";
import { SportType } from "@prisma/client";

interface SportIconProps extends React.SVGProps<SVGSVGElement> {
  sportType: SportType | string;
  className?: string;
}

export function SportIcon({ sportType, className = "w-5 h-5", ...props }: SportIconProps) {
  switch (sportType) {
    case "FOOTBALL":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16l-3-2-1-4 4-2 4 2-1 4z" />
          <path d="M12 16v6" />
          <path d="M9 14l-4 4" />
          <path d="M15 14l4 4" />
          <path d="M8 10L2 9" />
          <path d="M16 10l6-1" />
          <path d="M12 8V2" />
        </svg>
      );
    case "BASKETBALL":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20" />
          <path d="M12 2a14.5 14.5 0 0 1 0 20" />
          <path d="M2 12h20" />
          <path d="M4.9 4.9l14.2 14.2" />
          <path d="M4.9 19.1L19.1 4.9" />
        </svg>
      );
    case "TENNIS":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2c0 5.5 4.5 10 10 10" />
          <path d="M2 12c5.5 0 10 4.5 10 10" />
        </svg>
      );
    case "HOCKEY":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
          <path d="M5 21v-4L21 3" />
          <path d="M19 21v-4L3 3" />
          <ellipse cx="12" cy="19" rx="3" ry="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
  }
}
