"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/lib/news-data";
import { Clock, Eye, Zap, Trophy, MessageCircle, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

// ── Time helpers ───────────────────────────────────────────────
function useRelativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} хв тому`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} год тому`;
  return `${Math.floor(hours / 24)} дн тому`;
}

function formatViews(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return String(v);
}

// ─── HERO ARTICLE ─────────────────────────────────────────────
export function HeroArticle({ article }: { article: NewsArticle }) {
  const relTime = useRelativeTime(article.publishedAt);

  return (
    <Link href={`/news/${article.id}`} className="block group no-underline">
      <article
        id={`news-hero-${article.id}`}
        className="relative h-[440px] md:h-[520px] rounded-xl overflow-hidden cursor-pointer"
      >
      <Image
        src={article.image}
        alt={article.title}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
        <div className="flex items-center gap-2 mb-3">
          {article.isBreaking && (
            <Badge className="bg-[#ee2e24] text-white border-none text-[11px] font-bold px-2 py-0.5 animate-pulse">
              <Zap className="h-3 w-3 mr-1" /> ТЕРМІНОВІ НОВИНИ
            </Badge>
          )}
          <Badge variant="outline" className="border-white/30 text-white/80 text-[11px] bg-white/10 backdrop-blur-sm">
            <Trophy className="h-3 w-3 mr-1" /> {article.sport}
          </Badge>
        </div>

        <h1 className="text-white text-xl md:text-3xl font-bold leading-tight mb-3 max-w-3xl group-hover:text-white/90 transition-colors">
          {article.title}
        </h1>
        <p className="text-white/70 text-sm md:text-base leading-relaxed max-w-2xl line-clamp-2 mb-4">
          {article.excerpt}
        </p>

        <div className="flex items-center gap-4 text-white/60 text-xs">
          <span className="font-medium text-white/80">{article.author}</span>
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{relTime}</span>
          <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatViews(article.views)}</span>
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{Math.floor(article.views / 150)}</span>
          <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />{Math.floor(article.views / 300)}</span>
          <span className="flex items-center gap-1 hidden sm:flex">
            <Clock className="h-3 w-3" />{article.readTime} хв читання
          </span>
        </div>
      </div>
    </article>
    </Link>
  );
}

// ─── STANDARD NEWS CARD ───────────────────────────────────────
export function NewsCard({ article, size = "md" }: { article: NewsArticle; size?: "sm" | "md" | "lg" }) {
  const relTime = useRelativeTime(article.publishedAt);
  const isLg = size === "lg";
  const isSm = size === "sm";

  return (
    <Link href={`/news/${article.id}`} className="block group no-underline h-full">
      <article
        id={`news-card-${article.id}`}
        className={cn(
          "h-full rounded-xl overflow-hidden bg-card border border-border/50 cursor-pointer",
          "transition-all duration-300 hover:border-[#ee2e24]/30 hover:shadow-lg hover:shadow-[#ee2e24]/5",
          "hover:-translate-y-0.5 flex flex-col"
        )}
      >
      {/* Image */}
      <div className={cn("relative overflow-hidden", isSm ? "h-36" : isLg ? "h-52" : "h-44")}>
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute top-3 left-3">
          <Badge className="bg-black/60 backdrop-blur-sm text-white border-none text-[10px] font-bold">
            <Trophy className="h-3 w-3 mr-1" /> {article.categoryLabel}
          </Badge>
        </div>
        {article.isBreaking && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-[#ee2e24] text-white border-none text-[10px] font-bold">
              ТЕРМІНОВО
            </Badge>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="text-[11px] font-semibold text-[#ee2e24] uppercase tracking-wide mb-1.5">
          {article.sport}
        </div>
        <h3 className={cn(
          "font-bold text-foreground leading-snug mb-2 group-hover:text-[#ee2e24] transition-colors line-clamp-2",
          isSm ? "text-sm" : isLg ? "text-lg" : "text-base"
        )}>
          {article.title}
        </h3>
        {!isSm && (
          <p className="text-muted-foreground text-[13px] leading-relaxed line-clamp-2 mb-3">
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-auto pt-2">
          <span className="font-medium truncate mr-2">{article.author}</span>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatViews(article.views)}</span>
            <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{Math.floor(article.views / 150)}</span>
            <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />{Math.floor(article.views / 300)}</span>
          </div>
        </div>
      </div>
    </article>
    </Link>
  );
}

// ─── HORIZONTAL LIST ITEM ────────────────────────────────────
export function NewsListItem({ article }: { article: NewsArticle }) {
  const relTime = useRelativeTime(article.publishedAt);

  return (
    <Link href={`/news/${article.id}`} className="block group no-underline border-b border-border/40 last:border-0">
      <article
        id={`news-list-${article.id}`}
        className="flex gap-3 p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
      >
      <div className="relative w-20 h-14 rounded-md overflow-hidden shrink-0">
        <Image src={article.image} alt={article.title} fill sizes="80px" className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[10px] font-bold text-[#ee2e24] uppercase">{article.sport}</span>
          {article.isBreaking && (
            <span className="text-[9px] font-bold text-white bg-[#ee2e24] px-1 rounded">
              ТЕРМІНОВО
            </span>
          )}
        </div>
        <h4 className="text-[13px] font-semibold text-foreground leading-tight line-clamp-2 group-hover:text-[#ee2e24] transition-colors">
          {article.title}
        </h4>
        <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{relTime}</span>
          <span className="flex items-center gap-0.5"><Heart className="h-2.5 w-2.5" />{Math.floor(article.views / 150)}</span>
          <span className="flex items-center gap-0.5"><MessageCircle className="h-2.5 w-2.5" />{Math.floor(article.views / 300)}</span>
        </div>
      </div>
    </article>
    </Link>
  );
}
