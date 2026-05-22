"use client";

interface SportImageProps {
  src?: string | null;
  alt: string;
  fallback?: string;
  className?: string;
}

/**
 * A client-side image component with automatic emoji fallback on load error.
 * Required because onError cannot be used in Server Components.
 */
export function SportImage({
  src,
  alt,
  fallback = "🏅",
  className = "w-8 h-8 object-contain",
}: SportImageProps) {
  if (!src) {
    return <span className="select-none" aria-hidden>{fallback}</span>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        const parent = (e.currentTarget as HTMLImageElement).parentElement;
        if (parent) {
          (e.currentTarget as HTMLImageElement).remove();
          const span = document.createElement("span");
          span.textContent = fallback;
          span.className = "select-none";
          span.setAttribute("aria-hidden", "true");
          parent.appendChild(span);
        }
      }}
    />
  );
}
