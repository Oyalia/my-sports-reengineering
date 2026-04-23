"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "uk" | "en" | "pl";

export interface LangConfig {
  code: Language;
  label: string;
  flag: string;
  nativeName: string;
}

export const LANGUAGES: LangConfig[] = [
  { code: "uk", label: "UA", flag: "🇺🇦", nativeName: "Українська" },
  { code: "en", label: "EN", flag: "🇬🇧", nativeName: "English" },
  { code: "pl", label: "PL", flag: "🇵🇱", nativeName: "Polski" },
];

export const translations: Record<Language, Record<string, string>> = {
  uk: {
    // Header
    "nav.news": "Новини", "nav.matches": "Live матчі", "nav.search": "Пошук",
    "nav.login": "ВХІД", "nav.menu": "Меню", "nav.notifications": "Сповіщення",
    "nav.theme.dark": "Увімкнути темну тему", "nav.theme.light": "Увімкнути світлу тему",
    "nav.language": "Мова",
    // Sports nav tabs
    "sports.favorites": "ОБРАНЕ", "sports.football": "ФУТБОЛ", "sports.basketball": "БАСКЕТБОЛ",
    "sports.tennis": "ТЕНІС", "sports.hockey": "ХОКЕЙ", "sports.volleyball": "ВОЛЕЙБОЛ",
    "sports.handball": "ГАНДБОЛ", "sports.snooker": "СНУКЕР", "sports.more": "БІЛЬШЕ",
    // News categories
    "cat.all": "Усі", "cat.football": "Футбол", "cat.basketball": "Баскетбол",
    "cat.tennis": "Теніс", "cat.hockey": "Хокей", "cat.formula1": "Формула 1",
    "cat.transfers": "Трансфери",
    // News UI
    "news.breaking": "ТЕРМІНОВІ НОВИНИ", "news.trending": "Гарячі теми",
    "news.liveScores": "Live результати", "news.all": "Усі",
    "news.more": "Більше новин", "news.latest": "Останні новини",
    "news.empty": "Немає новин у цій категорії",
    "news.readMin": "хв читання", "news.ago": "тому",
    "news.minsAgo": "хв тому", "news.hoursAgo": "год тому", "news.daysAgo": "дн тому",
    // Follow us
    "social.follow": "Слідкуйте за нами",
    "social.desc": "Будьте в курсі усіх спортивних подій",
    // Sidebar
    "sidebar.pinned": "Закріплені ліги", "sidebar.countries": "Країни",
    // Countries
    "country.england": "Англія", "country.spain": "Іспанія", "country.germany": "Німеччина",
    "country.italy": "Італія", "country.france": "Франція", "country.portugal": "Португалія",
    "country.netherlands": "Нідерланди", "country.ukraine": "Україна",
    "country.belgium": "Бельгія", "country.turkey": "Туреччина",
    "country.russia": "Росія", "country.usa": "США", "country.world": "Увесь Світ",
    // Match statuses
    "match.finished": "КГ", "match.halftime": "ПЧ", "match.bet": "БЕТ",
    // Ticker
    "ticker.allMatches": "Усі матчі →",
    // Filter bar
    "filter.all": "ВСІ", "filter.live": "LIVE", "filter.odds": "КОЕФІЦІЄНТИ",
    "filter.finished": "ЗАВЕРШЕНІ", "filter.scheduled": "ЗАПЛАНОВАНІ",
    // Footer
    "footer.about": "Про нас", "footer.contact": "Контакти",
    "footer.ads": "Реклама", "footer.jobs": "Вакансії",
    "footer.sport": "Спорт", "footer.live": "Live", "footer.app": "Додаток",
    "footer.schedule": "Розклад матчів", "footer.tables": "Таблиці",
    "footer.stats": "Статистика",
    "footer.rights": "© 2026 MYSPORTS. Всі права захищені.",
    "footer.responsible": "18+ Відповідальна гра",
    // Hot topics
    "hot.elclasico": "Ель-класіко 2:2", "hot.mbappe": "Мбаппе → Реал",
    "hot.uclfinal": "ЛЧ фінал", "hot.derby": "Шахтар – Динамо",
    "hot.toronto": "Торонто у фіналі", "hot.sinner": "Синнер РГ",
    "hot.verstappen": "Ферстаппен Монако",
    // League names (sidebar + ticker)
    "league.epl": "АПЛ", "league.laliga": "Ла Ліга", "league.upl": "УПЛ",
    "league.ucl": "ЛЧ", "league.bundesliga": "Бундесліга", "league.ligue1": "Ліга 1",
    // Live ticker teams
    "team.burnley": "Бернлі", "team.mancity": "Ман Сіті", "team.real": "Реал",
    "team.barca": "Барса", "team.shakhtar": "Шахтар", "team.dynamo": "Динамо",
    "team.inter": "Інтер", "team.bvb": "БВБ", "team.rbleipzig": "РБ Лейпциг",
    "team.psg": "ПСЖ", "team.marseille": "Марсель",
    // Match sidebar widget
    "match.realMadrid": "Реал Мадрид", "match.barcelona": "Барселона",
    "match.mancityFull": "Ман Сіті", "match.dynamoFull": "Динамо",
  },

  en: {
    "nav.news": "News", "nav.matches": "Live Scores", "nav.search": "Search",
    "nav.login": "LOGIN", "nav.menu": "Menu", "nav.notifications": "Notifications",
    "nav.theme.dark": "Enable dark theme", "nav.theme.light": "Enable light theme",
    "nav.language": "Language",
    "sports.favorites": "FAVORITES", "sports.football": "FOOTBALL", "sports.basketball": "BASKETBALL",
    "sports.tennis": "TENNIS", "sports.hockey": "HOCKEY", "sports.volleyball": "VOLLEYBALL",
    "sports.handball": "HANDBALL", "sports.snooker": "SNOOKER", "sports.more": "MORE",
    "cat.all": "All", "cat.football": "Football", "cat.basketball": "Basketball",
    "cat.tennis": "Tennis", "cat.hockey": "Hockey", "cat.formula1": "Formula 1",
    "cat.transfers": "Transfers",
    "news.breaking": "BREAKING NEWS", "news.trending": "Trending",
    "news.liveScores": "Live Scores", "news.all": "All",
    "news.more": "More news", "news.latest": "Latest news",
    "news.empty": "No news in this category",
    "news.readMin": "min read", "news.ago": "ago",
    "news.minsAgo": "min ago", "news.hoursAgo": "hr ago", "news.daysAgo": "d ago",
    "social.follow": "Follow us",
    "social.desc": "Stay updated on all sports events",
    "sidebar.pinned": "Pinned leagues", "sidebar.countries": "Countries",
    "country.england": "England", "country.spain": "Spain", "country.germany": "Germany",
    "country.italy": "Italy", "country.france": "France", "country.portugal": "Portugal",
    "country.netherlands": "Netherlands", "country.ukraine": "Ukraine",
    "country.belgium": "Belgium", "country.turkey": "Turkey",
    "country.russia": "Russia", "country.usa": "USA", "country.world": "Worldwide",
    "match.finished": "FT", "match.halftime": "HT", "match.bet": "BET",
    "ticker.allMatches": "All matches →",
    "filter.all": "ALL", "filter.live": "LIVE", "filter.odds": "ODDS",
    "filter.finished": "FINISHED", "filter.scheduled": "SCHEDULED",
    "footer.about": "About", "footer.contact": "Contact",
    "footer.ads": "Advertise", "footer.jobs": "Careers",
    "footer.sport": "Sports", "footer.live": "Live", "footer.app": "App",
    "footer.schedule": "Match schedule", "footer.tables": "Tables",
    "footer.stats": "Statistics",
    "footer.rights": "© 2026 MYSPORTS. All rights reserved.",
    "footer.responsible": "18+ Responsible gambling",
    "hot.elclasico": "El Clasico 2:2", "hot.mbappe": "Mbappé → Real",
    "hot.uclfinal": "UCL Final", "hot.derby": "Shakhtar – Dynamo",
    "hot.toronto": "Toronto in final", "hot.sinner": "Sinner RG",
    "hot.verstappen": "Verstappen Monaco",
    "league.epl": "EPL", "league.laliga": "La Liga", "league.upl": "UPL",
    "league.ucl": "UCL", "league.bundesliga": "Bundesliga", "league.ligue1": "Ligue 1",
    "team.burnley": "Burnley", "team.mancity": "Man City", "team.real": "Real",
    "team.barca": "Barca", "team.shakhtar": "Shakhtar", "team.dynamo": "Dynamo",
    "team.inter": "Inter", "team.bvb": "BVB", "team.rbleipzig": "RB Leipzig",
    "team.psg": "PSG", "team.marseille": "Marseille",
    "match.realMadrid": "Real Madrid", "match.barcelona": "Barcelona",
    "match.mancityFull": "Man City", "match.dynamoFull": "Dynamo",
  },

  pl: {
    "nav.news": "Wiadomości", "nav.matches": "Wyniki Live", "nav.search": "Szukaj",
    "nav.login": "LOGUJ", "nav.menu": "Menu", "nav.notifications": "Powiadomienia",
    "nav.theme.dark": "Włącz ciemny motyw", "nav.theme.light": "Włącz jasny motyw",
    "nav.language": "Język",
    "sports.favorites": "ULUBIONE", "sports.football": "PIŁKA NOŻNA", "sports.basketball": "KOSZYKÓWKA",
    "sports.tennis": "TENIS", "sports.hockey": "HOKEJ", "sports.volleyball": "SIATKÓWKA",
    "sports.handball": "PIŁKA RĘCZNA", "sports.snooker": "SNOOKER", "sports.more": "WIĘCEJ",
    "cat.all": "Wszystkie", "cat.football": "Piłka nożna", "cat.basketball": "Koszykówka",
    "cat.tennis": "Tenis", "cat.hockey": "Hokej", "cat.formula1": "Formuła 1",
    "cat.transfers": "Transfery",
    "news.breaking": "PILNE", "news.trending": "Gorące tematy",
    "news.liveScores": "Wyniki live", "news.all": "Wszystkie",
    "news.more": "Więcej wiadomości", "news.latest": "Ostatnie wiadomości",
    "news.empty": "Brak wiadomości w tej kategorii",
    "news.readMin": "min czytania", "news.ago": "temu",
    "news.minsAgo": "min temu", "news.hoursAgo": "godz. temu", "news.daysAgo": "dni temu",
    "social.follow": "Obserwuj nas",
    "social.desc": "Bądź na bieżąco ze wszystkimi wydarzeniami sportowymi",
    "sidebar.pinned": "Przypięte ligi", "sidebar.countries": "Kraje",
    "country.england": "Anglia", "country.spain": "Hiszpania", "country.germany": "Niemcy",
    "country.italy": "Włochy", "country.france": "Francja", "country.portugal": "Portugalia",
    "country.netherlands": "Holandia", "country.ukraine": "Ukraina",
    "country.belgium": "Belgia", "country.turkey": "Turcja",
    "country.russia": "Rosja", "country.usa": "USA", "country.world": "Cały świat",
    "match.finished": "KO", "match.halftime": "PO", "match.bet": "ZAKŁAD",
    "ticker.allMatches": "Wszystkie mecze →",
    "filter.all": "WSZYSTKIE", "filter.live": "LIVE", "filter.odds": "KURSY",
    "filter.finished": "ZAKOŃCZONE", "filter.scheduled": "PLANOWANE",
    "footer.about": "O nas", "footer.contact": "Kontakt",
    "footer.ads": "Reklama", "footer.jobs": "Praca",
    "footer.sport": "Sport", "footer.live": "Live", "footer.app": "Aplikacja",
    "footer.schedule": "Terminarz meczów", "footer.tables": "Tabele",
    "footer.stats": "Statystyki",
    "footer.rights": "© 2026 MYSPORTS. Wszelkie prawa zastrzeżone.",
    "footer.responsible": "18+ Odpowiedzialna gra",
    "hot.elclasico": "El Clasico 2:2", "hot.mbappe": "Mbappé → Real",
    "hot.uclfinal": "Finał LM", "hot.derby": "Szachtar – Dynamo",
    "hot.toronto": "Toronto w finale", "hot.sinner": "Sinner RG",
    "hot.verstappen": "Verstappen Monako",
    "league.epl": "PL", "league.laliga": "La Liga", "league.upl": "UPL",
    "league.ucl": "LM", "league.bundesliga": "Bundesliga", "league.ligue1": "Ligue 1",
    "team.burnley": "Burnley", "team.mancity": "Man City", "team.real": "Real",
    "team.barca": "Barca", "team.shakhtar": "Szachtar", "team.dynamo": "Dynamo",
    "team.inter": "Inter", "team.bvb": "BVB", "team.rbleipzig": "RB Lipsk",
    "team.psg": "PSG", "team.marseille": "Marsylia",
    "match.realMadrid": "Real Madryt", "match.barcelona": "Barcelona",
    "match.mancityFull": "Man City", "match.dynamoFull": "Dynamo",
  },
};

// ── Localized news articles ─────────────────────────────────────
export const newsTranslations: Record<Language, Record<string, { title: string; excerpt: string; sport: string; categoryLabel: string }>> = {
  uk: {}, // default — use raw data
  en: {
    n1: { title: "Real Madrid and Barcelona draw in the season's final El Clasico: 2:2", excerpt: "Dramatic contest in the 78th minute — Yamal equalized after a lightning counter-attack. Both clubs continue their fight for the Spanish title.", sport: "La Liga", categoryLabel: "Football" },
    n2: { title: "Champions League: Bayern crush PSG 3:1 and reach the final", excerpt: "Musiala scored a brace while Kane netted the decisive third goal in the 87th minute. Bayern will face Real Madrid in the final.", sport: "Champions League", categoryLabel: "Football" },
    n3: { title: "Shakhtar – Dynamo: the classic derby ends 1:1", excerpt: "Mudryk opened the scoring for Dynamo in the first half, but Sudakov equalized after the break. Neither side gave an inch.", sport: "UPL", categoryLabel: "Football" },
    n4: { title: "NBA: Lakers knock out Golden State in playoffs — 118:105", excerpt: "LeBron James posted 34 points, 11 rebounds and 9 assists in the playoff win. Lakers lead the series 3:1.", sport: "NBA", categoryLabel: "Basketball" },
    n5: { title: "EuroLeague: Barcelona defend the title — win over CSKA in Game 4", excerpt: "The Spanish club reached the EuroLeague final after a tense series against CSKA. Decker scored 28 points.", sport: "EuroLeague", categoryLabel: "Basketball" },
    n6: { title: "Roland Garros: Sinner reaches the quarter-final after beating Medvedev", excerpt: "Jannik Sinner delivered incredible clay-court tennis, beating the defending finalist in three sets 6:3, 6:4, 7:5.", sport: "Roland Garros", categoryLabel: "Tennis" },
    n7: { title: "Svitolina advances to the third round at Roland Garros with a convincing win", excerpt: "Elina Svitolina claimed her 30th clay-court win of the season, defeating her opponent 6:2, 6:3.", sport: "Roland Garros", categoryLabel: "Tennis" },
    n8: { title: "NHL Playoffs: Toronto Maple Leafs in the Stanley Cup Final after 47 years", excerpt: "The legendary Toronto franchise finally reached the Stanley Cup Finals. Mattias Ekter scored the winner 2 minutes into overtime.", sport: "NHL", categoryLabel: "Hockey" },
    n9: { title: "Ice Hockey Worlds: Ukraine beat France to reach the quarter-finals", excerpt: "The blue-and-yellows won convincingly 5:2 and reach the World Championship quarter-final at the Elite level for the first time.", sport: "Ice Hockey WC", categoryLabel: "Hockey" },
    n10: { title: "Formula 1: Verstappen takes pole position at the Monaco Grand Prix", excerpt: "The Dutchman set a lightning lap time in wet conditions, claiming his 62nd career pole. Hamilton will start second.", sport: "F1", categoryLabel: "Formula 1" },
    n11: { title: "Transfer: Mbappé signs a 5-year deal with Real Madrid — official", excerpt: "Real Madrid officially announced the signing of Kylian Mbappé. The French forward signed a contract until 2031.", sport: "Transfers", categoryLabel: "Transfers" },
    n12: { title: "Manchester United in talks with Filipe Terêj from Atlético Madrid", excerpt: "According to insiders, Man United are ready to offer €75m for the Portuguese defender. The club is looking for a Dalot replacement.", sport: "Transfers", categoryLabel: "Transfers" },
  },
  pl: {
    n1: { title: "Real Madryt i Barcelona remisują w ostatnim El Clasico sezonu: 2:2", excerpt: "Dramatyczna akcja w 78. minucie — Yamal wyrównał po błyskawicznej kontrze. Oba kluby kontynuują walkę o tytuł mistrza Hiszpanii.", sport: "La Liga", categoryLabel: "Piłka nożna" },
    n2: { title: "Liga Mistrzów: Bayern rozgromił PSG 3:1 i awansował do finału", excerpt: "Musiala zaliczył dublet, a Kane strzelił decydującą trzecią bramkę w 87. minucie. Bayern zmierzy się w finale z Realem Madryt.", sport: "Liga Mistrzów", categoryLabel: "Piłka nożna" },
    n3: { title: "Szachtar – Dynamo: klasyczne derby kończy się remisem 1:1", excerpt: "Mudryk otworzył wynik dla Dynamo w pierwszej połowie, ale Sudakow wyrównał po przerwie. Żadna z drużyn nie ustąpiła ani na krok.", sport: "UPL", categoryLabel: "Piłka nożna" },
    n4: { title: "NBA: Lakers eliminują Golden State w play-offach — 118:105", excerpt: "LeBron James zdobył 34 punkty, 11 zbiórek i 9 asyst w zwycięskim meczu play-off. Lakers prowadzą w serii 3:1.", sport: "NBA", categoryLabel: "Koszykówka" },
    n5: { title: "Euroliga: Barcelona broni tytułu — wygrana z CSKA w meczu 4", excerpt: "Hiszpański klub awansował do finału Euroligi po zaciętej serii z CSKA. Decker zdobył 28 punktów.", sport: "Euroliga", categoryLabel: "Koszykówka" },
    n6: { title: "Roland Garros: Sinner awansuje do ćwierćfinału po wygranej z Miedwiediewem", excerpt: "Jannik Sinner zaprezentował znakomity tenis na kortach ziemnych, pokonując finalistę w trzech setach 6:3, 6:4, 7:5.", sport: "Roland Garros", categoryLabel: "Tenis" },
    n7: { title: "Switolina awansuje do trzeciej rundy Roland Garros po przekonującym zwycięstwie", excerpt: "Elina Switolina odniosła swoje 30. zwycięstwo w tym sezonie na kortach ziemnych, pokonując rywalkę 6:2, 6:3.", sport: "Roland Garros", categoryLabel: "Tenis" },
    n8: { title: "Playoffs NHL: Toronto Maple Leafs w finale Pucharu Stanleya po 47 latach", excerpt: "Legendarny klub z Toronto w końcu dotarł do finału Pucharu Stanleya. Mattias Ekter strzelił zwycięskiego gola w 2. minucie dogrywki.", sport: "NHL", categoryLabel: "Hokej" },
    n9: { title: "MŚ w hokeju: Ukraina pokonuje Francję i awansuje do ćwierćfinału", excerpt: "Niebiesko-żółci wygrali przekonująco 5:2 i po raz pierwszy w historii awansują do ćwierćfinału MŚ w Dywizji Elity.", sport: "MŚ Hockey", categoryLabel: "Hokej" },
    n10: { title: "Formuła 1: Verstappen zdobywa pole position na GP Monako", excerpt: "Holender wyznaczył błyskawiczny czas okrążenia w deszczu i osiągnął swoje 62. pole w karierze. Hamilton wystartuje z drugiej pozycji.", sport: "F1", categoryLabel: "Formuła 1" },
    n11: { title: "Transfer: Mbappé podpisuje 5-letni kontrakt z Realem Madryt — oficjalnie", excerpt: "Real Madryt oficjalnie ogłosił podpisanie Kyliana Mbappé. Francuski napastnik podpisał kontrakt do 2031 roku.", sport: "Transfery", categoryLabel: "Transfery" },
    n12: { title: "Manchester United prowadzi rozmowy z Filipe Terêjem z Atlético Madryt", excerpt: "Według informatorów Man United gotowy jest zaoferować 75 mln euro za portugalskiego obrońcę. Klub szuka zastępstwa dla Dalota.", sport: "Transfery", categoryLabel: "Transfery" },
  },
};

// ── Context ─────────────────────────────────────────────────────
interface LangContextType {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
}

const LangContext = createContext<LangContextType>({
  lang: "uk", setLang: () => {}, t: (k) => k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("uk");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("mysports-lang") as Language | null;
    if (stored && ["uk", "en", "pl"].includes(stored)) setLangState(stored);
  }, []);

  const setLang = (l: Language) => {
    setLangState(l);
    localStorage.setItem("mysports-lang", l);
  };

  const t = (key: string): string =>
    translations[lang]?.[key] ?? translations["uk"][key] ?? key;

  if (!mounted) return <>{children}</>;

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
