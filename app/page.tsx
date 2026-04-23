"use client";

import { Header } from "@/components/layout/Header";
import { SportsNav } from "@/components/layout/SportsNav";
import { LiveTicker } from "@/components/news/LiveTicker";
import { NewsFeed } from "@/components/news/NewsFeed";
import { useLang } from "@/components/language-provider";

function Footer() {
  const { t } = useLang();

  const sections = [
    {
      title: "MYSPORTS",
      links: [
        { label: t("footer.about"), href: "#" },
        { label: t("footer.contact"), href: "#" },
        { label: t("footer.ads"), href: "#" },
        { label: t("footer.jobs"), href: "#" },
      ],
    },
    {
      title: t("sports.football").charAt(0) + t("sports.football").slice(1).toLowerCase(),
      links: [
        { label: "⚽ " + t("sports.football").charAt(0) + t("sports.football").slice(1).toLowerCase(), href: "#" },
        { label: "🏀 " + t("sports.basketball").charAt(0) + t("sports.basketball").slice(1).toLowerCase(), href: "#" },
        { label: "🎾 " + t("sports.tennis").charAt(0) + t("sports.tennis").slice(1).toLowerCase(), href: "#" },
        { label: "🏒 " + t("sports.hockey").charAt(0) + t("sports.hockey").slice(1).toLowerCase(), href: "#" },
      ],
    },
    {
      title: "Live",
      links: [
        { label: t("nav.matches"),       href: "/matches" },
        { label: t("footer.schedule"),   href: "/matches" },
        { label: t("footer.tables"),     href: "#" },
        { label: t("footer.stats"),      href: "#" },
      ],
    },
    {
      title: "App",
      links: [
        { label: "iOS App", href: "#" },
        { label: "Android App", href: "#" },
        { label: "API", href: "#" },
        { label: "RSS", href: "#" },
      ],
    },
  ];

  return (
    <footer className="bg-[#001e28] text-white/50 py-8 mt-8">
      <div className="max-w-screen-2xl mx-auto px-4">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-6">
          <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7">
            <rect width="36" height="36" rx="8" fill="#ee2e24" />
            <path
              d="M6 26V10l6 8 6-8v16M24 10v16M24 18h6M30 10v16"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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
                  <li key={link.label}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs">{t("footer.rights")}</p>
          <p className="text-xs">{t("footer.responsible")}</p>
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <LiveTicker />
      <SportsNav showPageSwitcher={true} />
      <main className="flex-1 bg-background">
        <div className="max-w-screen-2xl mx-auto px-4 py-6">
          <NewsFeed />
        </div>
      </main>
      <Footer />
    </div>
  );
}
