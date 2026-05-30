"use client";

import { useState } from "react";

interface SportImageProps {
  src?: string | null;
  alt: string;
  fallback?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Universal image component with emoji/initials fallback.
 * Uses <img> with crossOrigin="anonymous" to allow SVG from Wikipedia & DiceBear.
 */
export function SportImage({
  src,
  alt,
  fallback = "🏅",
  className = "w-8 h-8 object-contain",
  style,
}: SportImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    // Try to show styled initials if fallback is text (not emoji)
    const isEmoji = typeof fallback === "string" && /\p{Emoji}/u.test(fallback);
    if (typeof fallback === "string" && !isEmoji && fallback.length <= 4) {
      return (
        <span
          className={`${className} flex items-center justify-center font-black text-white/80 bg-white/10 rounded-lg select-none`}
          style={style}
          aria-hidden
        >
          {fallback}
        </span>
      );
    }
    return (
      <span className="select-none" style={style} aria-hidden>
        {fallback}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
