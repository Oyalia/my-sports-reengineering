import { Trophy, Users, Star, Globe } from "lucide-react";
import Link from "next/link";

export default function CatalogIndexPage() {
  const sections = [
    {
      href: "/catalog/leagues",
      icon: Trophy,
      title: "Ліги",
      description: "Переглядайте ліги з усього світу — від Прем'єр-ліги до Ліги чемпіонів",
      color: "#ee2e24",
      count: "15+ ліг",
    },
    {
      href: "/catalog/teams",
      icon: Users,
      title: "Команди",
      description: "Детальна інформація про клуби, їх склади, тренерів та турнірні позиції",
      color: "#3b82f6",
      count: "25+ команд",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page hero */}
      <div className="text-center space-y-3 pt-4 pb-6">
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-white/60 mb-2">
          <Globe className="h-3.5 w-3.5 text-[#ee2e24]" />
          Спортивний каталог
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Спортивна<br />
          <span className="gradient-text-accent">база даних</span>
        </h1>
        <p className="text-white/50 max-w-md mx-auto text-base">
          Вся інформація про ліги, команди та гравців в одному місці
        </p>
      </div>

      {/* Section cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
        {sections.map(({ href, icon: Icon, title, description, color, count }) => (
          <Link key={href} href={href} className="block group no-underline">
            <div className="glass-card p-6 h-full flex flex-col gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: `${color}22`, border: `1px solid ${color}44` }}
              >
                <Icon className="h-6 w-6" style={{ color }} />
              </div>

              <div className="flex-1">
                <h2 className="text-lg font-bold text-white mb-1">{title}</h2>
                <p className="text-sm text-white/50 leading-relaxed">{description}</p>
              </div>

              <div className="flex items-center justify-between">
                <span className="stat-chip">{count}</span>
                <span
                  className="text-xs font-semibold transition-colors group-hover:opacity-100 opacity-60"
                  style={{ color }}
                >
                  Переглянути →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
