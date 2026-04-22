import { Header } from "@/components/layout/Header";
import { SportsNav } from "@/components/layout/SportsNav";
import { LiveTicker } from "@/components/news/LiveTicker";
import { NewsFeed } from "@/components/news/NewsFeed";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <Header />

      {/* Live scores ticker */}
      <LiveTicker />

      {/* News ↔ Matches page switcher + quick sport links */}
      <SportsNav showPageSwitcher={true} />

      {/* Main content */}
      <main className="flex-1 bg-background">
        <div className="max-w-screen-2xl mx-auto px-4 py-6">
          <NewsFeed />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#001e28] text-white/50 py-8 mt-8">
        <div className="max-w-screen-2xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div>
              <h4 className="text-white font-bold text-sm mb-3">FlashScore UA</h4>
              <ul className="space-y-1.5 text-xs">
                {["Про нас", "Контакти", "Реклама", "Вакансії"].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Спорт</h4>
              <ul className="space-y-1.5 text-xs">
                {["⚽ Футбол", "🏀 Баскетбол", "🎾 Теніс", "🏒 Хокей"].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Live</h4>
              <ul className="space-y-1.5 text-xs">
                {["Live результати", "Розклад матчів", "Таблиці", "Статистика"].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Додаток</h4>
              <ul className="space-y-1.5 text-xs">
                {["iOS App", "Android App", "API", "RSS"].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs">
              © 2026 FlashScore UA. Всі права захищені.
            </p>
            <p className="text-xs">
              18+ Відповідальна гра
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
