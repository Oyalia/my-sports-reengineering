import Link from "next/link";
import { Home, Trophy, Activity, Instagram, Twitter, Youtube, Github, Mail, MapPin } from "lucide-react";
import { SportIcon } from "@/components/catalog/SportIcon";

export function Footer() {
  const sections = [
    {
      title: "Платформа",
      links: [
        { label: "Головна", href: "/" },
        { label: "Спортивний каталог", href: "/catalog" },
        { label: "Live Трекер", href: "/matches" },
        { label: "Обране", href: "/favorites" },
      ],
    },
    {
      title: "Функціонал",
      links: [
        { label: "Ліги та турніри", href: "/catalog/leagues" },
        { label: "Всі команди", href: "/catalog/teams" },
        { label: "Тир-листи", href: "/tier-lists" },
        { label: "Команда Мрії", href: "/dream-team" },
      ],
    },
    {
      title: "Види спорту",
      links: [
        { label: <span className="flex items-center gap-2"><SportIcon sportType="FOOTBALL" className="w-4 h-4 text-emerald-400" /> Футбол</span>, href: "/catalog/leagues?sport=FOOTBALL" },
        { label: <span className="flex items-center gap-2"><SportIcon sportType="BASKETBALL" className="w-4 h-4 text-orange-400" /> Баскетбол</span>, href: "/catalog/leagues?sport=BASKETBALL" },
        { label: <span className="flex items-center gap-2"><SportIcon sportType="TENNIS" className="w-4 h-4 text-yellow-400" /> Теніс</span>, href: "/catalog/leagues?sport=TENNIS" },
        { label: <span className="flex items-center gap-2"><SportIcon sportType="HOCKEY" className="w-4 h-4 text-sky-400" /> Хокей</span>, href: "/catalog/leagues?sport=HOCKEY" },
      ],
    },
  ];

  return (
    <footer className="relative mt-20 pt-16 pb-8 overflow-hidden">
      {/* Background styling */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#000a0f] pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-20 -left-24 w-72 h-72 bg-[#ee2e24]/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-screen-2xl mx-auto px-6">
        
        {/* Top section */}
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 pb-12 border-b border-white/10">
          
          {/* Brand info */}
          <div className="max-w-sm space-y-6">
            <div className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ee2e24] to-orange-500 flex items-center justify-center shadow-lg shadow-[#ee2e24]/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <span className="text-white font-black text-2xl tracking-tight">
                MY<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ee2e24] to-orange-500">SPORTS</span>
              </span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              Ваша головна спортивна платформа. Глобальний каталог, аналітика матчів, свіжі новини та детальна статистика гравців.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: Twitter, href: "#", color: "hover:text-sky-400 hover:bg-sky-400/10" },
                { icon: Instagram, href: "#", color: "hover:text-pink-500 hover:bg-pink-500/10" },
                { icon: Youtube, href: "#", color: "hover:text-red-500 hover:bg-red-500/10" },
                { icon: Github, href: "#", color: "hover:text-white hover:bg-white/10" },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 transition-all duration-300 ${social.color}`}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links grid */}
          <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-3 gap-8 xl:gap-16">
            {sections.map((sec) => (
              <div key={sec.title} className="space-y-4">
                <h4 className="text-white font-bold text-sm uppercase tracking-wider">{sec.title}</h4>
                <ul className="space-y-2.5">
                  {sec.links.map((link, i) => (
                    <li key={i}>
                      <Link href={link.href} className="text-sm text-white/50 hover:text-white hover:translate-x-1 inline-block transition-all duration-300 no-underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom section */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-xs text-center md:text-left">
            © {new Date().getFullYear()} MYSPORTS. Всі права захищені. Розроблено з пристрастю до спорту.
          </p>
          <div className="flex items-center gap-6 text-xs text-white/30">
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Україна</span>
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> support@mysports.com</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
