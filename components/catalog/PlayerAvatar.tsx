import { User } from "lucide-react";
import { SportImage } from "./SportImage";

interface PlayerAvatarProps {
  src?: string | null;
  alt: string;
  seed: string;
  className?: string;
  iconClassName?: string;
  style?: React.CSSProperties;
}

export function PlayerAvatar({ src, alt, seed, className, iconClassName, style }: PlayerAvatarProps) {
  // If src is provided, SportImage will try to load it. If it fails or is null, it renders the fallback.
  return (
    <SportImage
      src={src}
      alt={alt}
      className={className}
      style={style}
      fallback={
        <div className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#0d1117] ${className || ""}`}>
          <SportImage
            src={`https://api.dicebear.com/9.x/shapes/svg?seed=${seed}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`}
            alt="Background pattern"
            className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen"
          />
          <User className={`relative z-10 text-white/70 drop-shadow-lg ${iconClassName || "w-1/2 h-1/2"}`} />
        </div>
      }
    />
  );
}
