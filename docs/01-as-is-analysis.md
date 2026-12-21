# Аналіз вихідного стану системи (As-Is Reverse Engineering)

**Об'єкт реінжинірингу:** MySports Analytics Platform (`Oyalia/my-sports`, commit `1dc7307`, тег `v0.0.0-baseline`)  
**Дата фіксації базового зрізу:** 10.12.2026  
**Джерело метрик:** [`docs/metrics/baseline.json`](./metrics/baseline.json) (зібрано автоматично за допомогою `scripts/collect-metrics.mjs`)

---

## 1. Загальна характеристика архітектури As-Is

Вихідний проєкт побудований на стеку **Next.js 16 (App Router) + React 19 + TypeScript 5 + Prisma 7 (PostgreSQL) + NextAuth v4 + Socket.IO + Tailwind CSS v4**. Система має багатий функціонал (каталог ліг/команд/гравців, розклад матчів, live-симулятор, fantasy Dream Team, tier-листи, голосування Ballon d'Or, новини, підписка Premium через LiqPay, адмін-панель), але через швидку ітеративну розробку накопичила значний **архітектурний, кодовий та безпековий технічний борг**.

```mermaid
flowchart TD
    UI["App Router Pages & God Components<br/>(MatchDetailClient 1248 LOC, PlayerPage 760 LOC)"]
    SA["Monolithic Server Actions<br/>(actions/catalog.ts 542 LOC, admin.ts, fantasy.ts)"]
    API["API Routes<br/>(/api/webhooks/liqpay, /api/search, /api/auth)"]
    SRV["server.ts<br/>HTTP + Socket.IO + setInterval Simulator"]
    DB["PostgreSQL via Prisma<br/>(log: ['query'] in prod + дубль prisma.js)"]

    UI -->|"Прямі запити Prisma<br/>(dashboard/page.tsx)"| DB
    UI -->|"Нетипізовані пропси (any)"| SA
    SA -->|"Без Zod-валідації та RBAC-шару"| DB
    API -->|"Без повної перевірки суми/схеми"| DB
    SRV -->|"N+1 оновлення у setInterval<br/>CORS: * + global.io"| DB
```

---

## 2. Базові кількісні метрики («ДО»)

| Категорія | Метрика | Значення (`v0.0.0-baseline`) |
|---|---|---|
| **Обсяг та модульність** | Кількість вихідних файлів | `139` |
| | Загальний обсяг (LOC / Code LOC) | `16 787` / `14 840` |
| | Середній розмір файлу | `120.8 LOC` |
| | Найбільший файл | `1 248 LOC` (`app/matches/[id]/MatchDetailClient.tsx`) |
| | Файлів > 500 LOC | `4` |
| | Файлів > 300 LOC | `10` |
| **Складність (McCabe)** | Середня цикломатична складність файлу | `10.2` |
| | Максимальна цикломатична складність | `189` (`MatchDetailClient.tsx`) |
| **Типізація та якість** | Явні використання `any` у вихідному коді | `172` |
| | Виклики `console.*` | `28` |
| | Помилки ESLint (`error`) | `252` |
| | Попередження ESLint (`warning`) | `136` |
| | Загалом проблем ESLint | `388` |
| | Порушень `@typescript-eslint/no-explicit-any` | `204` |
| | Порушень `@typescript-eslint/no-unused-vars` | `107` |
| **Тестування** | Пройдено тест-сьютів Jest | `3 / 6` (**3 падають**, 50% fail) |
| | Пройдено тестів | `33` |
| | Branch coverage (на імпортованих модулях) | `25%` (ілюзія покриття через відсутність `collectCoverageFrom` у `jest.config.mjs`) |
| **Архітектура та CI** | Окремий доменний шар (`lib/domain`) | Ні |
| | Сервісний шар (`lib/services`) | Ні |
| | Централізовані RBAC-гарди (`lib/auth/guards.ts`) | Ні |
| | Валідація змінних середовища (`lib/env.ts`) | Ні |
| | Суворі CI Quality Gates (без `continue-on-error`) | Ні |

---

## 3. Найкритичніші точки концентрації технічного боргу (Hotspots)

| № | Файл | LOC | Складність | Явних `any` | Основна проблема |
|---|---|---:|---:|---:|---|
| 1 | `app/matches/[id]/MatchDetailClient.tsx` | 1 248 | 189 | 43 | God Component: 6 вкладок, live-сокет, SVG-іконки, баг `FormBadge` |
| 2 | `app/catalog/teams/[id]/players/[playerId]/page.tsx` | 760 | 131 | 14 | Монолітна сторінка профілю гравця з нетипізованим JSON `extendedData` |
| 3 | `app/catalog/teams/[id]/page.tsx` | 549 | 70 | 18 | Змішання завантаження даних, мапінгу та рендерингу 4 секцій |
| 4 | `actions/catalog.ts` | 542 | 37 | 11 | Монолітний Server Actions файл, баг `isUuid` для `cuid()`, некеровані ключі кешу |
| 5 | `app/catalog/leagues/[id]/page.tsx` | 437 | 68 | 32 | Висока концентрація `any` та дублювання логіки таблиць |
| 6 | `app/dashboard/page.tsx` | 435 | 25 | 2 | Дубльований послідовний запит `user.findUnique`, вибірка `user` без `select` |
| 7 | `server.ts` | 165 | 36 | 1 | Змішання HTTP/WS ініціалізації та `setInterval` симулятора, `CORS: *` |

---

## 4. Каталог виявлених дефектів (Code, Architecture & Security Smells)

### 4.1. Критичні дефекти безпеки (P0)
1. **SEC-01 (`lib/liqpay.ts`):** Захардкоджені sandbox-ключі як fallback у коді та порівняння підпису через `===` (вразливість до timing-атак замість `crypto.timingSafeEqual`).
2. **SEC-02 (`app/api/webhooks/liqpay/route.ts`):** Відсутня валідація Zod для розкодованого payload, не перевіряються `amount` та `currency` тарифного плану, крихкий парсинг `orderId.split("_")`.
3. **SEC-03 (`actions/fantasy.ts`):** Сервер довіряє клієнтському значенню `data.budget` без перерахунку вартості гравців на сервері; відсутня перевірка дублікатів гравців і ролі капітана.
4. **SEC-04 (`actions/admin.ts`):** Відсутня Zod-валідація параметрів та захист від самовидалення/самопониження адміністратора (`deleteUser`, `updateUserRole`).
5. **SEC-05 (`middleware.ts`):** Захищено лише префікс `/dashboard`; маршрути `/admin/*`, `/content/*` та `/favorites` не перевіряються на рівні middleware.
6. **SEC-06 (`app/dashboard/page.tsx`):** Запит `prisma.user.findMany()` без `select` завантажує хеші паролів користувачів у пам'ять сервера.
7. **SEC-07 (`server.ts`, `next.config.ts`):** `cors: { origin: "*" }` у Socket.IO та відсутність базових HTTP security headers.

### 4.2. Функціональні та runtime-баги (P1)
1. **BUG-01 (`actions/awards.ts:19`):** Запит фільтрує гравців за неіснуючим полем `where.dateOfBirth` замість `birthDate` зі схеми Prisma — приховано через `let where: any`.
2. **BUG-02 (`app/matches/[id]/MatchDetailClient.tsx:20`):** Компонент `FormBadge` повертає літеру `"П"` і для перемоги (`W`), і для поразки (`L`).
3. **BUG-03 (`actions/catalog.ts`):** Перевірка `isUuid` для пошуку за `id`, попри те що `prisma/schema.prisma` використовує `@default(cuid())`.
4. **BUG-04 (`__tests__`):** 3 із 6 тест-сьютів падають (включно з ESM-трансформацією `lucide-react`), а `sports-domain.test.ts` тестує локально скопійовані функції замість реальних модулів.

### 4.3. Архітектурні та інфраструктурні недоліки (P2)
1. **ARC-01:** Відсутній чіткий поділ на шари (Domain → Services → Server Actions / API Routes → UI).
2. **ARC-02:** Відсутнє розширення типів NextAuth (`types/next-auth.d.ts`), що спричиняє десятки `(session.user as any).id` та зайві запити ролі в БД.
3. **ARC-03:** `lib/prisma.ts` завжди вмикає `log: ["query"]` навіть у production; поруч зберігається зайвий скомпільований `lib/prisma.js`.
4. **ARC-04:** Дублювання конфігурації Jest (`package.json` + `jest.config.mjs`) та вимкнені гейти якості в `.github/workflows/ci.yml` (`continue-on-error: true`).
5. **ARC-05:** Відсутні `app/error.tsx`, `app/not-found.tsx`, `app/loading.tsx` для контрольованої обробки збоїв.

---

## 5. План реінжинірингу (Цільові етапи)

1. `v0.1.0-hygiene-and-tooling` — гігієна репозиторію, типізація NextAuth, Zod env, логер, суворі CI-гейти.
2. `v0.2.0-domain-and-validation` — виділення чистого доменного шару (`lib/domain/`) та схем валідації (`lib/validations/`).
3. `v0.3.0-architecture-services` — централізовані RBAC-гарди, сервісний шар (`lib/services/`), екстракція `match-simulator.ts`.
4. `v0.4.0-security-hardening` — усунення SEC-01..SEC-07, security headers, App Router error/loading boundaries.
5. `v0.5.0-ui-decomposition` — декомпозиція God-компонентів, усунення всіх `any` та 388 проблем ESLint.
6. `v0.6.0-testing-and-qa` — виправлення та розширення піраміди тестів із чесним coverage.
7. `v1.0.0-reengineered` — фінальний збір метрик, ADR, порівняльний звіт «до/після», оновлення README та CHANGELOG.
