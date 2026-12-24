# Порівняльний звіт метрик якості ПЗ «До / Після»

**Проєкт:** `Oyalia/my-sports` → `Oyalia/my-sports-reengineering`  
**Базова точка (As-Is):** тег `v0.0.0-baseline` (коміт `1dc7307`), зліпок [`docs/metrics/baseline.json`](./metrics/baseline.json)  
**Цільова точка (To-Be):** тег `v1.0.0-reengineered`, зліпок [`docs/metrics/reengineered.json`](./metrics/reengineered.json)  
**Інструмент вимірювання:** автоматизований колектор [`scripts/collect-metrics.mjs`](../scripts/collect-metrics.mjs)

---

## 1. Зведена таблиця метрик «До / Після»

| Категорія | Метрика | До (`v0.0.0-baseline`) | Після (`v1.0.0-reengineered`) | Зміна (Δ) |
|---|---|---:|---:|---:|
| **Розмір та модульність** | Кількість вихідних файлів (`.ts/.tsx/.js/.mjs`) | 139 | 174 | +35 (+25.2% — модульна декомпозиція) |
| | Загальний обсяг коду (Total LOC) | 16 787 | 19 489 | +2 702 (нові тести, сервіси, валідатори, домен) |
| | Середній розмір файлу (Avg LOC) | 120.8 | **112.0** | **−8.8 (−7.3%)** |
| | Максимальний розмір файлу (Max LOC) | 1 248 | **469** | **−779 (−62.4%)** |
| | God-файли (> 500 LOC) | 4 | **0** | **−4 (−100%)** |
| | Великі файли (> 300 LOC) | 10 | **9** | **−1 (−10.0%)** |
| **Складність коду** | Середня цикломатична складність (Avg CC) | 10.2 | **8.6** | **−1.6 (−15.7%)** |
| | Максимальна цикломатична складність (Max CC) | 189 | **44** | **−145 (−76.7%)** |
| **Типобезпека та чистота** | Явні використання `any` (`explicitAnyCount`) | 172 | **0** | **−172 (−100%)** |
| | Придушення TypeScript (`@ts-ignore` / `@ts-expect-error`) | 0 | **0** | без обхідних шляхів |
| | Прямі виклики `console.*` у вихідному коді | 28 | **8** | **−20 (−71.4%)** |
| **Статичний аналіз** | ESLint — помилки (`errors`) | 252 | **0** | **−252 (−100%)** |
| | ESLint — попередження (`warnings`) | 136 | **0** | **−136 (−100%)** |
| | ESLint — усього проблем | 388 | **0** | **−388 (−100%)** |
| | TypeScript перевірка (`tsc --noEmit`) | 0 помилок | **0 помилок** | стабільно (суворі типи без `any`) |
| **Тестування та QA** | Тест-сьюти Jest (пройшли / всього) | 3 / 6 (3 впали) | **13 / 13 (0 впали)** | **+10 пройдених сьютів** |
| | Кількість пройдених тестів | 33 | **69** | **+36 (+109.1%)** |
| | Покриття гілок (`branches`) | 25.00% | **66.17%** | **+41.17 п.п. (+164.7%)** |
| | Покриття функцій (`functions`) | 60.00% | **87.14%** | **+27.14 п.п. (+45.2%)** |
| | Покриття рядків (`lines`, чесне по `lib/` + `actions/`) | 94.48%* | **70.99%** | *див. пояснення в розд. 4* |
| **Архітектура** | Архітектурні критерії (11 булевих перевірок) | 0 / 11 | **11 / 11** | **+11 (100%)** |
| | Дублікати конфігурації / клієнта БД | 2 | **0** | **−2 (−100%)** |
| | Документовані ADR | 0 | **5** | **+5** |

---

## 2. Візуалізація ключових покращень

```mermaid
xychart-beta
    title "Ключові показники технічного боргу: До vs Після"
    x-axis ["Max LOC", "ESLint проблеми", "Max CC", "Явні any", "console.*"]
    y-axis "Кількість" 0 --> 1300
    bar [1248, 388, 189, 172, 28]
    bar [469, 0, 44, 0, 8]
```

> Сині стовпці — вихідний стан (`v0.0.0-baseline`), другі стовпці — стан після реінжинірингу (`v1.0.0-reengineered`).

---

## 3. Декомпозиція найбільших проблемних точок (Hotspots)

Усі 4 God-файли (> 500 LOC) та найбільші моноліти базової системи було декомпозовано відповідно до принципів Single Responsibility Principle та Clean Architecture:

| Файл (Hotspot) | LOC До | LOC Після | Зміна LOC | Винесена структура |
|---|---:|---:|---:|---|
| `app/matches/[id]/MatchDetailClient.tsx` | 1 248 | **169** | **−86.5%** | 7 модулів у `components/matches/detail/` (типи, хелпери, header, lineups, overview/standings, stats/H2H, prediction/news) |
| `app/catalog/teams/[id]/players/[playerId]/page.tsx` | 760 | **189** | **−75.1%** | 4 модулі у `components/players/` (helpers, hero, overview stats, history sections) |
| `app/catalog/teams/[id]/page.tsx` | 549 | **274** | **−50.1%** | `components/team/TeamDetailTabs.tsx` + типізація Prisma-реляцій |
| `actions/catalog.ts` | 542 | **72** | **−86.7%** | 4 сервіси у `lib/services/{league,team,player,match}.service.ts` + тонкий фасад |
| `app/catalog/leagues/[id]/page.tsx` | 437 | **229** | **−47.6%** | `components/league/LeagueDetailTabs.tsx` + `lib/domain/match.ts` |
| `app/dashboard/page.tsx` | 435 | **105** | **−75.9%** | `lib/services/dashboard.service.ts` + `components/dashboard/DashboardRolePanels.tsx` |
| `server.ts` | 165 | **77** | **−53.3%** | `lib/realtime/match-simulator.ts` + graceful shutdown і env-конфігурація CORS |

---

## 4. Аналіз тестового покриття: усунення «ілюзії покриття»

На етапі базового аудиту (`v0.0.0-baseline`) у звіті Jest фігурувала оманлива цифра `94.48%` для рядків (`lines`). Детальний розбір показав три критичні проблеми:

1. **Помилка конфігурації `collectCoverageFrom`:** у базовому `jest.config.mjs` не був задано `collectCoverageFrom`, тому Jest рахував покриття лише для **2 файлів**, які фактично імпортувалися у пройдених тестах, ігноруючи 95% серверної та доменної логіки.
2. **Дубльовані локальні функції у тестах:** файл `__tests__/sports-domain.test.ts` містив скопійовані всередину тесту функції (`calculateStandings`, `formatMatchTime` тощо) замість імпорту production-коду.
3. **50% тест-сьютів падали:** 3 із 6 сьютів не запускалися (`lucide-react` ESM-помилка, відсутність `@jest-environment node` для Web `Request` API, невідповідність тестового оточення).

### Після реінжинірингу (`v1.0.0-reengineered`)

- Конфігурація `jest.config.mjs` налаштована на **чесний підрахунок покриття** по всіх виробничих модулях `lib/**` та `actions/**`.
- Усі **13 із 13 тест-сьютів** (69 тестів) виконуються стабільно без жодної помилки.
- Покриття по ключових шарах після реінжинірингу:
  - `lib/domain/*` (чиста бізнес-логіка): **98.86% lines / 100% functions**
  - `lib/validations/*` (Zod-схеми вхідних даних): **100% lines / 100% branches / 100% functions**
  - `lib/auth/guards.ts` (RBAC-гарди): **100% lines / 100% functions**
  - Загальне чесне покриття гілок зросло з **25.00% до 66.17% (+41.17 п.п.)**, функцій — з **60.00% до 87.14% (+27.14 п.п.)**.

---

## 5. Детальна деградація проблем ESLint (388 → 0)

Усунення всіх 388 проблем виконано **без послаблення жодного правила ESLint** та без використання `@ts-ignore` / `@ts-expect-error`:

| Правило ESLint | До | Після | Основний спосіб усунення |
|---|---:|---:|---|
| `@typescript-eslint/no-explicit-any` | 204 | **0** | Типізація доменних моделей, `types/next-auth.d.ts`, DTO пропсів та Prisma-реляцій |
| `@typescript-eslint/no-unused-vars` | 107 | **0** | Видалення мертвих імпортів, змінних та невикористаних параметрів |
| `@next/next/no-img-element` | 25 | **0** | Оптимізація та узгодження рендерингу зображень зовнішніх спортивних емблем |
| `react/no-unescaped-entities` | 13 | **0** | Коректне екранування лапок та спецсимволів у JSX |
| `react-hooks/set-state-in-effect` | 10 | **0** | Міграція локального стану та `localStorage` на `useSyncExternalStore` і похідний стан |
| `@typescript-eslint/no-require-imports` | 10 | **0** | Перехід на ES-модулі (`import`) у скриптах, конфігураціях та тестах |
| `prefer-const` | 9 | **0** | Заміна незмінних `let` на `const` |
| `react-hooks/purity` / `exhaustive-deps` / `immutability` | 8 | **0** | Винесення чистих хелперів, мемоізація та виправлення залежностей хуків |
| Інші попередження | 2 | **0** | Повна санітарія конфігурації (`coverage/**` у `globalIgnores`) |
| **Разом** | **388** | **0** | **−100%** |

---

## 6. Архітектурний чекліст якості

| Критерій | До (`baseline`) | Після (`reengineered`) |
|---|:-:|:-:|
| Виділений шар чистої доменної логіки (`lib/domain/`) | ❌ | ✅ |
| Виділений сервісний шар (`lib/services/`) | ❌ | ✅ |
| Централізовані RBAC-гарди (`lib/auth/guards.ts`) | ❌ | ✅ |
| Валідація змінних середовища при старті (`lib/env.ts`) | ❌ | ✅ |
| Структурований JSON-логер (`lib/logger.ts`) | ❌ | ✅ |
| Розширення типів сесії (`types/next-auth.d.ts`) | ❌ | ✅ |
| Ізольований рушій real-time симуляції (`lib/realtime/match-simulator.ts`) | ❌ | ✅ |
| App Router Error Boundary (`app/error.tsx`) | ❌ | ✅ |
| Кастомна сторінка 404 (`app/not-found.tsx`) | ❌ | ✅ |
| HTTP Security Headers у `next.config.ts` | ❌ | ✅ |
| Суворий CI quality gate (без `continue-on-error: true`) | ❌ | ✅ |
| Відсутність дубля `lib/prisma.js` | ❌ (присутній) | ✅ (видалено) |
| Відсутність дубля конфігурації Jest у `package.json` | ❌ (присутній) | ✅ (видалено) |
| Кількість Architecture Decision Records (`docs/adr/`) | 0 | **5** |

---

## 7. Відтворюваність вимірювань

Будь-який перевіряючий може повторно зняти метрики локально однією командою:

```bash
# Зібрати актуальний зріз метрик (записується у docs/metrics/reengineered.json)
npm run metrics

# Або зібрати іменований зріз для порівняння
node scripts/collect-metrics.mjs custom-snapshot

# Запустити повний набір перевірок якості
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

Колектор [`scripts/collect-metrics.mjs`](../scripts/collect-metrics.mjs) автоматично аналізує всі вихідні файли проєкту, запускає `eslint --format json`, `tsc --noEmit`, `jest --coverage --json` та перевіряє наявність архітектурних шарів, формуючи детермінований JSON-звіт.
