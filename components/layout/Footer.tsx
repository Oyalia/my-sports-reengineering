import Link from "next/link";
import { Home } from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";

export function Footer() {
  const sections = [
    {
      title: "MYSPORTS",
      links: [
        { label: "Про нас", href: "/about" },
        { label: "Контакти", href: "/contact" },
        { label: "Реклама", href: "/ads" },
        { label: "Вакансії", href: "/careers" },
      ],
    },
    {
      title: "Види спорту",
      links: [
        { label: <span className="flex items-center gap-1.5"><SportIcon sportType="FOOTBALL" className="w-3.5 h-3.5" /> Футбол</span>, href: "/catalog/leagues?sport=FOOTBALL" },
        { label: <span className="flex items-center gap-1.5"><SportIcon sportType="BASKETBALL" className="w-3.5 h-3.5" /> Баскетбол</span>, href: "/catalog/leagues?sport=BASKETBALL" },
        { label: <span className="flex items-center gap-1.5"><SportIcon sportType="TENNIS" className="w-3.5 h-3.5" /> Теніс</span>, href: "/catalog/leagues?sport=TENNIS" },
        { label: <span className="flex items-center gap-1.5"><SportIcon sportType="HOCKEY" className="w-3.5 h-3.5" /> Хокей</span>, href: "/catalog/leagues?sport=HOCKEY" },
      ],
    },
    {
      title: "Live",
      links: [
        { label: "Live матчі",       href: "/matches?status=live" },
        { label: "Розклад матчів",   href: "/matches?status=scheduled" },
        { label: "Таблиці",          href: "/catalog/leagues" },
        { label: "Статистика",       href: "/catalog/teams" },
      ],
    },
  ];

  return (
    <footer className="bg-[#001e28] text-white/50 py-8 mt-8">
      <div className="max-w-screen-2xl mx-auto px-4">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-6 group">
          <div className="w-8 h-8 rounded-lg bg-[#ee2e24] flex items-center justify-center transition-transform group-hover:scale-105">
            <Home className="h-4 w-4 text-white" />
          </div>
          <span className="text-white font-black text-lg tracking-tight">
            MY<span className="text-[#ee2e24]">SPORTS</span>
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          {sections.map((sec) => (
            <div key={sec.title}>
              <h4 className="text-white font-bold text-sm mb-3">{sec.title}</h4>
              <ul className="space-y-1.5 text-xs">
                {sec.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs">© 2026 MYSPORTS. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
}
