export type SportCategory =
  | "all"
  | "football"
  | "basketball"
  | "tennis"
  | "hockey"
  | "hockey"
  | "volleyball"
  | "transfers";

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  category: SportCategory;
  categoryLabel: string;
  sport: string;
  sportEmoji: string;
  image: string;
  author: string;
  publishedAt: string; // ISO string
  readTime: number; // minutes
  isBreaking?: boolean;
  isFeatured?: boolean;
  views: number;
  tags: string[];
}

export interface LiveScoreTicker {
  id: string;
  homeTeam: string;
  awayTeam: string;
  score: string;
  minute: string;
  league: string;
  leagueFlag: string;
  isHot?: boolean;
}

// ─── LIVE TICKER ──────────────────────────────────────
export const liveTickerScores: LiveScoreTicker[] = [
  { id: "t1", homeTeam: "Бернлі", awayTeam: "Ман Сіті", score: "0:1", minute: "56'", league: "АПЛ", leagueFlag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", isHot: true },
  { id: "t2", homeTeam: "Реал", awayTeam: "Барса", score: "2:2", minute: "78'", league: "Ла Ліга", leagueFlag: "🇪🇸", isHot: true },
  { id: "t3", homeTeam: "Шахтар", awayTeam: "Динамо", score: "1:1", minute: "67'", league: "УПЛ", leagueFlag: "🇺🇦" },
  { id: "t4", homeTeam: "Інтер", awayTeam: "Ман Сіті", score: "0:0", minute: "34'", league: "ЛЧ", leagueFlag: "⭐" },
  { id: "t5", homeTeam: "БВБ", awayTeam: "РБ Лейпциг", score: "2:1", minute: "45'", league: "Бундесліга", leagueFlag: "🇩🇪" },
  { id: "t6", homeTeam: "ПСЖ", awayTeam: "Марсель", score: "3:1", minute: "89'", league: "Ліга 1", leagueFlag: "🇫🇷" },
];

// ─── NEWS ARTICLES ─────────────────────────────────────
export const newsArticles: NewsArticle[] = [
  // FEATURED / HERO
  {
    id: "n1",
    title: "Реал Мадрид та Барселона зіграли в нічию у фінальному ель-класіко сезону: 2:2",
    excerpt:
      "Драматичне протистояння в 78-й хвилині — Ямаль вирівняв рахунок після блискавичної контратаки. Обидва клуби продовжують боротьбу за титул чемпіона Іспанії.",
    category: "football",
    categoryLabel: "Футбол",
    sport: "Ла Ліга",
    sportEmoji: "⚽",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=800&auto=format&fit=crop",
    author: "Олексій Коваль",
    publishedAt: "2026-04-22T21:45:00Z",
    readTime: 5,
    isBreaking: true,
    isFeatured: true,
    views: 142300,
    tags: ["ель-класіко", "Реал Мадрид", "Барселона", "Ла Ліга"],
  },

  // FOOTBALL
  {
    id: "n2",
    title: "Ліга чемпіонів: Баварія розгромила ПСЖ — 3:1 та вийшла у фінал",
    excerpt:
      "Мюзіала оформив дубль, а Кейн забив вирішальний третій гол на 87-й хвилині. Мюнхенці зустрінуться у фіналі з Реалом Мадрид.",
    category: "football",
    categoryLabel: "Футбол",
    sport: "Ліга чемпіонів",
    sportEmoji: "⚽",
    image: "https://images.unsplash.com/photo-1600250395178-40fe752e5189?q=80&w=800&auto=format&fit=crop",
    author: "Ігор Петренко",
    publishedAt: "2026-04-22T20:30:00Z",
    readTime: 4,
    isBreaking: false,
    views: 89500,
    tags: ["ЛЧ", "Баварія", "ПСЖ", "фінал"],
  },
  {
    id: "n3",
    title: "Шахтар — Динамо: класичне дербі завершилось нічиєю 1:1",
    excerpt:
      "Мудрик відкрив рахунок для Динамо у першому таймі, але Судаков вирівняв після перерви. Обидві команди не відступали ні на крок.",
    category: "football",
    categoryLabel: "Футбол",
    sport: "УПЛ",
    sportEmoji: "⚽",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=800&auto=format&fit=crop",
    author: "Михайло Сидоренко",
    publishedAt: "2026-04-22T19:15:00Z",
    readTime: 3,
    views: 67200,
    tags: ["УПЛ", "Шахтар", "Динамо", "дербі"],
  },

  // BASKETBALL
  {
    id: "n4",
    title: "НБА: Лейкерс нокаутували Голден Стейт у плей-оф — 118:105",
    excerpt:
      "ЛеБрон Джеймс набрав 34 очки, 11 підборів та 9 результативних передач у переможному матчі плей-оф. Лейкерс ведуть у серії 3:1.",
    category: "basketball",
    categoryLabel: "Баскетбол",
    sport: "НБА",
    sportEmoji: "🏀",
    image: "https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=800&auto=format&fit=crop",
    author: "Сергій Марченко",
    publishedAt: "2026-04-22T18:00:00Z",
    readTime: 4,
    views: 52100,
    tags: ["НБА", "Лейкерс", "плей-оф", "ЛеБрон"],
  },
  {
    id: "n5",
    title: "Євролига: Барселона захищає чемпіонство — перемога над ЦСКА у фіналі 4",
    excerpt:
      "Іспанський клуб вийшов у фінал Євроліги після напруженої серії проти московського ЦСКА. Декер набрав 28 очок.",
    category: "basketball",
    categoryLabel: "Баскетбол",
    sport: "Євроліга",
    sportEmoji: "🏀",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=800&auto=format&fit=crop",
    author: "Аліна Ткач",
    publishedAt: "2026-04-22T16:30:00Z",
    readTime: 3,
    views: 28400,
    tags: ["Євроліга", "Барселона", "ЦСКА", "фінал"],
  },

  // TENNIS
  {
    id: "n6",
    title: "Ролан Гаррос: Синнер виходить у чвертьфінал після перемоги над Медведєвим",
    excerpt:
      "Яник Синнер показав неймовірний теніс на ґрунтовому покритті, перемігши чинного фіналіста в трьох сетах 6:3, 6:4, 7:5.",
    category: "tennis",
    categoryLabel: "Теніс",
    sport: "Ролан Гаррос",
    sportEmoji: "🎾",
    image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=800&auto=format&fit=crop",
    author: "Катерина Бойко",
    publishedAt: "2026-04-22T15:45:00Z",
    readTime: 3,
    views: 41300,
    tags: ["Ролан Гаррос", "Синнер", "Медведєв", "Grand Slam"],
  },
  {
    id: "n7",
    title: "Світоліна виходить у третє коло Ролан Гаррос після переконливої перемоги",
    excerpt:
      "Еліна Світоліна здобула свою 30-у перемогу на ґрунтовому покритті цього сезону, перемігши суперницю 6:2, 6:3.",
    category: "tennis",
    categoryLabel: "Теніс",
    sport: "Ролан Гаррос",
    sportEmoji: "🎾",
    image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=800&auto=format&fit=crop",
    author: "Ніна Гриценко",
    publishedAt: "2026-04-22T14:00:00Z",
    readTime: 2,
    views: 35700,
    tags: ["Ролан Гаррос", "Світоліна", "WTA", "Україна"],
  },

  // HOCKEY
  {
    id: "n8",
    title: "НХЛ плей-оф: Торонто Мейпл Ліфс у фіналі після 47 років очікування",
    excerpt:
      "Легендарна команда з Торонто нарешті вийшла у Кубок Стенлі. Маттіс Ектер забив переможний гол на 2-й хвилині овертайму.",
    category: "hockey",
    categoryLabel: "Хокей",
    sport: "НХЛ",
    sportEmoji: "🏒",
    image: "https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?q=80&w=800&auto=format&fit=crop",
    author: "Роман Данилюк",
    publishedAt: "2026-04-22T13:15:00Z",
    readTime: 5,
    isBreaking: true,
    views: 78900,
    tags: ["НХЛ", "Торонто", "Кубок Стенлі", "плей-оф"],
  },
  {
    id: "n9",
    title: "ЧС з хокею: збірна України перемагає Францію та виходить у чвертьфінал",
    excerpt:
      "Синьо-жовті здобули переконливу перемогу 5:2 і вперше в історії виходять у чвертьфінал чемпіонату світу в Елітному дивізіоні.",
    category: "hockey",
    categoryLabel: "Хокей",
    sport: "ЧС з хокею",
    sportEmoji: "🏒",
    image: "https://images.unsplash.com/photo-1515523110800-9415d13b84a8?q=80&w=800&auto=format&fit=crop",
    author: "Антон Ліщенко",
    publishedAt: "2026-04-22T11:30:00Z",
    readTime: 3,
    views: 29600,
    tags: ["ЧС хокей", "Україна", "збірна", "чвертьфінал"],
  },

  // MORE FOOTBALL
  {
    id: "n13",
    title: "Ліверпуль в напруженому матчі переграє Арсенал та наближається до чемпіонства",
    excerpt: "Гол Салаха на останніх хвилинах приніс червоним надзвичайно важливі три очки в боротьбі за титул.",
    category: "football",
    categoryLabel: "Футбол",
    sport: "АПЛ",
    sportEmoji: "⚽",
    image: "https://images.unsplash.com/photo-1600250395178-40fe752e5189?q=80&w=800&auto=format&fit=crop",
    author: "Андрій Ткачук",
    publishedAt: "2026-04-22T07:30:00Z",
    readTime: 4,
    views: 85200,
    tags: ["АПЛ", "Ліверпуль", "Арсенал"],
  },
  {
    id: "n14",
    title: "Збірна України розпочинає підготовку до чемпіонату Європи",
    excerpt: "Сергій Ребров оголосив розширений список гравців. Команда проведе три контрольні поєдинки перед стартом турніру.",
    category: "football",
    categoryLabel: "Футбол",
    sport: "Збірні",
    sportEmoji: "⚽",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=800&auto=format&fit=crop",
    author: "Олександр Зінченко",
    publishedAt: "2026-04-21T18:00:00Z",
    readTime: 3,
    views: 110400,
    tags: ["Збірна України", "Євро-2026", "Ребров"],
  },
  // MORE BASKETBALL
  {
    id: "n15",
    title: "Стеф Каррі встановлює новий рекорд за кількістю реалізованих триочкових у плей-оф",
    excerpt: "Лідер Голден Стейт знову вписав своє ім'я в історію, реалізувавши 10 триочкових кидків в одному матчі.",
    category: "basketball",
    categoryLabel: "Баскетбол",
    sport: "НБА",
    sportEmoji: "🏀",
    image: "https://images.unsplash.com/photo-1542652694-40abf526446e?q=80&w=800&auto=format&fit=crop",
    author: "Сергій Марченко",
    publishedAt: "2026-04-21T09:15:00Z",
    readTime: 2,
    views: 74100,
    tags: ["НБА", "Каррі", "Голден Стейт"],
  },
  {
    id: "n16",
    title: "Даллас Маверікс сенсаційно вибивають Денвер Наггетс",
    excerpt: "Лука Дончич оформив трипл-дабл та вивів свою команду до фіналу конференції.",
    category: "basketball",
    categoryLabel: "Баскетбол",
    sport: "НБА",
    sportEmoji: "🏀",
    image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?q=80&w=800&auto=format&fit=crop",
    author: "Максим Коваленко",
    publishedAt: "2026-04-20T12:00:00Z",
    readTime: 3,
    views: 63500,
    tags: ["НБА", "Даллас", "Дончич"],
  },
  // MORE TENNIS
  {
    id: "n17",
    title: "Карлос Алькарас перемагає Новака Джоковича в епічному п'ятисетовику",
    excerpt: "Молодий іспанець довів свою перевагу на корті, здолавши першу ракетку світу після 4 годин боротьби.",
    category: "tennis",
    categoryLabel: "Теніс",
    sport: "ATP",
    sportEmoji: "🎾",
    image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=800&auto=format&fit=crop",
    author: "Вікторія Савчук",
    publishedAt: "2026-04-19T20:30:00Z",
    readTime: 5,
    views: 95300,
    tags: ["Алькарас", "Джокович", "ATP"],
  },
  {
    id: "n18",
    title: "Марта Костюк здобуває свій третій титул WTA у кар'єрі",
    excerpt: "Українська тенісистка показала фантастичну гру у фіналі турніру в Штутгарті.",
    category: "tennis",
    categoryLabel: "Теніс",
    sport: "WTA",
    sportEmoji: "🎾",
    image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=800&auto=format&fit=crop",
    author: "Ірина Левченко",
    publishedAt: "2026-04-18T16:45:00Z",
    readTime: 3,
    views: 52800,
    tags: ["Костюк", "WTA", "Україна"],
  },

  // TRANSFERS
  {
    id: "n11",
    title: "Трансфер: Мбаппе підписав контракт з Реалом Мадрид на 5 років — офіційно",
    excerpt:
      "Реал Мадрид офіційно оголосив про підписання Кіліана Мбаппе. Французький форвард підписав контракт до 2031 року.",
    category: "transfers",
    categoryLabel: "Трансфери",
    sport: "Трансфери",
    sportEmoji: "🔄",
    image: "https://images.unsplash.com/photo-1600250395178-40fe752e5189?q=80&w=800&auto=format&fit=crop",
    author: "Юлія Савченко",
    publishedAt: "2026-04-22T09:00:00Z",
    readTime: 3,
    views: 215000,
    tags: ["трансфери", "Мбаппе", "Реал Мадрид"],
  },
  {
    id: "n12",
    title: "Манчестер Юнайтед веде переговори з Філіпе Тережу з Атлетіко Мадрид",
    excerpt:
      "За даними інсайдерів, МЮ готові запропонувати 75 млн євро за португальського захисника. Клуб шукає заміну Далоту.",
    category: "transfers",
    categoryLabel: "Трансфери",
    sport: "Трансфери",
    sportEmoji: "🔄",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=800&auto=format&fit=crop",
    author: "Богдан Мороз",
    publishedAt: "2026-04-22T08:00:00Z",
    readTime: 2,
    views: 44200,
    tags: ["трансфери", "МЮ", "Атлетіко", "АПЛ"],
  },
];

export const newsCategories: { id: SportCategory; label: string; emoji: string }[] = [
  { id: "all", label: "Усі", emoji: "📰" },
  { id: "football", label: "Футбол", emoji: "⚽" },
  { id: "basketball", label: "Баскетбол", emoji: "🏀" },
  { id: "tennis", label: "Теніс", emoji: "🎾" },
  { id: "hockey", label: "Хокей", emoji: "🏒" },
  { id: "transfers", label: "Трансфери", emoji: "🔄" },
];
