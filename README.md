# MySports — Реінжиніринг інформаційної системи спортивної аналітики

[![CI](https://github.com/Oyalia/my-sports-reengineering/actions/workflows/ci.yml/badge.svg)](https://github.com/Oyalia/my-sports-reengineering/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0%20errors%20%7C%200%20warnings-4B32C3?logo=eslint)
![Tests](https://img.shields.io/badge/Jest-13%2F13%20suites%20(69%20tests)-C21325?logo=jest)

> **Курсовий проєкт** з дисципліни **«Розробка та реінжиніринг програмних систем»**.  
> Виконано поетапний реінжиніринг вихідного застосунку [`Oyalia/my-sports`](https://github.com/Oyalia/my-sports) із повним збереженням історії git, фіксацією базового стану (`v0.0.0-baseline`), автоматичним збором метрик «До / Після», семантичними релізними тегами та архітектурною документацією (ADR, As-Is / To-Be діаграми, журнал рефакторингів).

---

## Ключові результати реінжинірингу («До / Після»)

Повний порівняльний звіт: [`docs/03-metrics-before-after.md`](./docs/03-metrics-before-after.md) | JSON-зліпки: [`baseline.json`](./docs/metrics/baseline.json) → [`reengineered.json`](./docs/metrics/reengineered.json)

| Метрика якості | До (`v0.0.0-baseline`) | Після (`v1.0.0-reengineered`) | Покращення |
|---|---:|---:|---:|
| **ESLint проблеми (errors / warnings)** | 388 (252 / 136) | **0 (0 / 0)** | **−100%** |
| **Явні використання `any`** | 172 | **0** | **−100%** |
| **God-файли (> 500 LOC)** | 4 | **0** | **−100%** |
| **Максимальний розмір файлу (LOC)** | 1 248 | **469** | **−62.4%** |
| **Макс. цикломатична складність (Max CC)** | 189 | **44** | **−76.7%** |
| **Середня складність (Avg CC)** | 10.2 | **8.6** | **−15.7%** |
| **Прямі виклики `console.*`** | 28 | **8** | **−71.4%** |
| **Тест-сьюти Jest (пройшли / всього)** | 3 / 6 | **13 / 13** | **100% pass** |
| **Кількість тестів** | 33 | **69** | **+109.1%** |
| **Покриття гілок (`branches`)** | 25.00% | **66.17%** | **+41.17 п.п.** |
| **Архітектурні критерії (чекліст)** | 0 / 11 | **11 / 11** | **100%** |

---

## Цільова шарова архітектура (To-Be)

Детальніше з діаграмами послідовності та обґрунтуванням: [`docs/02-to-be-architecture.md`](./docs/02-to-be-architecture.md).

```mermaid
flowchart TB
    subgraph Client["Presentation Layer (app/ + components/)"]
        UI["App Router Pages & Modular UI Components"]
        ERR["Resilience Boundaries (error.tsx / not-found.tsx / loading.tsx)"]
    end

    subgraph Security["Edge & Access Control"]
        MW["middleware.ts (RBAC routes)"]
        GUARDS["lib/auth/guards.ts (requireAuth / requireRole / requireAdmin)"]
        VAL["lib/validations/* (Zod DTO Schemas)"]
    end

    subgraph Application["Application & Realtime Layer"]
        ACT["actions/* (Thin Server Action Facades)"]
        API["app/api/* (REST & Signed Webhooks)"]
        SRV["lib/services/* (League, Team, Player, Match, Dashboard)"]
        RT["lib/realtime/match-simulator.ts + server.ts"]
    end

    subgraph Domain["Pure Domain Layer (lib/domain/)"]
        DOM["match.ts · standings.ts · fantasy.ts · subscription.ts"]
    end

    subgraph Infra["Infrastructure (lib/)"]
        PRISMA["lib/prisma.ts (Prisma 7 + pg Pool)"]
        ENV["lib/env.ts (Zod Env)"]
        LOG["lib/logger.ts (Structured JSON Logger)"]
        LIQ["lib/liqpay.ts (timingSafeEqual Crypto)"]
    end

    UI --> MW --> ACT & API
    ACT & API --> GUARDS & VAL
    ACT & API --> SRV
    SRV --> DOM
    SRV --> PRISMA & LOG
    API --> LIQ
    RT --> PRISMA & LOG
    PRISMA --> ENV
```

---

## Документація реінжинірингу

| Документ | Опис |
|---|---|
| [`docs/01-as-is-analysis.md`](./docs/01-as-is-analysis.md) | Зворотна інженерія вихідної системи (`As-Is`), аудит архітектурних дефектів, вразливостей безпеки та технічного боргу |
| [`docs/02-to-be-architecture.md`](./docs/02-to-be-architecture.md) | Цільова шарова архітектура (`To-Be`), діаграми компонентів та потоків даних (Mermaid) |
| [`docs/03-metrics-before-after.md`](./docs/03-metrics-before-after.md) | Порівняльний аналіз метрик якості «До / Після», розбір декомпозиції hotspots та чесного тестового покриття |
| [`docs/04-reengineering-log.md`](./docs/04-reengineering-log.md) | Журнал трасування рефакторингів за каталогом Мартіна Фаулера із прив'язкою до комітів і тегів |
| [`CHANGELOG.md`](./CHANGELOG.md) | Поетапний список змін за версіями та тегами |
| [`docs/adr/ADR-001`](./docs/adr/ADR-001-layered-service-architecture.md) | Шарова сервісна архітектура та ізоляція доменної логіки |
| [`docs/adr/ADR-002`](./docs/adr/ADR-002-strict-typescript-and-zod-contracts.md) | Сувора типізація TypeScript та централізовані Zod-контракти |
| [`docs/adr/ADR-003`](./docs/adr/ADR-003-security-hardening-and-rbac.md) | Посилення безпеки, RBAC-гарди та захист платіжного webhook LiqPay |
| [`docs/adr/ADR-004`](./docs/adr/ADR-004-god-component-decomposition.md) | Декомпозиція God-компонентів і міграція на React 19 патерни |
| [`docs/adr/ADR-005`](./docs/adr/ADR-005-realtime-extraction-and-ci-gates.md) | Ізоляція real-time симулятора та суворі CI quality gates |

---

## Етапи реінжинірингу та Git-теги

Історія змін організована за принципом **Conventional Commits** та розмічена 8 анотованими семантичними тегами:

| Тег | Етап | Ключові зміни |
|---|---|---|
| `v0.0.0-baseline` | Етап 0 | Зафіксовано вихідний стан `Oyalia/my-sports` (`1dc7307`), створено колектор метрик та звіт As-Is |
| `v0.1.0-hygiene-and-tooling` | Етап 1 | Видалено дублі (`lib/prisma.js`, дубль Jest), додано `types/next-auth.d.ts`, `lib/env.ts`, `lib/logger.ts`, суворі CI gates |
| `v0.2.0-domain-and-validation` | Етап 2 | Виділено чистий домен `lib/domain/*` та Zod-схеми `lib/validations/*`, переведено тести на production-код |
| `v0.3.0-architecture-services` | Етап 3 | Створено `lib/auth/guards.ts`, `lib/services/*`, `lib/realtime/match-simulator.ts`, виправлено runtime-баги (`dateOfBirth`, `isUuid`) |
| `v0.4.0-security-hardening` | Етап 4 | Посилено безпеку LiqPay webhook, RBAC у `middleware.ts`, серверний розрахунок fantasy-бюджету, HTTP security headers, `error.tsx` / `not-found.tsx` |
| `v0.5.0-ui-decomposition` | Етап 5 | Декомпозовано всі 5 God-компонентів, усунуто 172 `any` та всі 388 проблем ESLint, мігровано локальне сховище на `useSyncExternalStore` |
| `v0.6.0-testing-and-qa` | Етап 6 | Розширено тестову базу до 13/13 сьютів (69 тестів), досягнуто 66.17% покриття гілок і 98.9% покриття домену |
| `v1.0.0-reengineered` | Етап 7 | Фінальні метрики `reengineered.json`, 5 ADR, архітектурні діаграми, журнал рефакторингів, `CHANGELOG.md` та стійка збірка |

Переглянути історію тегів та комітів локально:

```bash
git tag -n9
git log --oneline --decorate v0.0.0-baseline..v1.0.0-reengineered
```

---

## Технологічний стек

| Компонент | Технологія |
|---|---|
| **Framework / SSR** | Next.js 16 (App Router + Turbopack) + React 19 + TypeScript 5 |
| **UI / Стилізація** | shadcn/ui + Tailwind CSS v4 + Lucide Icons |
| **Автентифікація та RBAC** | NextAuth.js (Credentials + JWT) + типізована сесія + `middleware.ts` |
| **Валідація** | Zod (`lib/env.ts`, `lib/validations/*`) |
| **ORM та БД** | Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL |
| **Real-time** | Custom Node HTTP Server + Socket.IO (`lib/realtime/match-simulator.ts`) |
| **Оплати** | LiqPay Checkout + захищений Webhook (`crypto.timingSafeEqual`) |
| **Тестування та QA** | Jest + Testing Library + ESLint 9 + GitHub Actions CI |

---

## Швидкий старт

```bash
# 1. Клонування репозиторію
git clone https://github.com/Oyalia/my-sports-reengineering.git
cd my-sports-reengineering

# 2. Встановлення залежностей
npm install

# 3. Налаштування змінних середовища
cp .env.example .env
# Заповніть DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, LIQPAY_* у .env

# 4. Генерація Prisma клієнта та міграції
npx prisma generate
npx prisma migrate dev

# 5. (Опціонально) Наповнення тестовими даними
npm run db:seed

# 6. Запуск у режимі розробки (включно з Socket.IO)
npm run dev
# Відкрийте http://localhost:3000
```

---

## Команди перевірки якості та збору метрик

```bash
# Статичний аналіз (0 помилок, 0 попереджень)
npm run lint

# Сувора перевірка типів TypeScript
npm run typecheck

# Запуск усіх юніт- та інтеграційних тестів
npm test

# Тести з чесним звітом покриття (./coverage/)
npm run test:coverage

# Автоматичний збір метрик якості у docs/metrics/reengineered.json
npm run metrics

# Production-збірка Next.js
npm run build
```

---

## Структура проєкту після реінжинірингу

```text
my-sports-reengineering/
├── app/                         # Next.js App Router (сторінки, API routes, error/not-found/loading)
├── actions/                     # Тонкі фасади Next.js Server Actions
├── components/                  # Модульні UI-компоненти
│   ├── dashboard/               # Панелі ролей кабінету
│   ├── league/                  # Вкладки деталей ліги
│   ├── matches/detail/          # 7 декомпозованих модулів сторінки матчу
│   ├── players/                 # 4 модулі профілю гравця
│   └── team/                    # Вкладки деталей команди
├── lib/
│   ├── auth/guards.ts           # Централізовані RBAC-гарди та ActionResult<T>
│   ├── domain/                  # Чиста бізнес-логіка (match, standings, fantasy, subscription)
│   ├── realtime/                # Ізольований рушій Socket.IO симуляції матчів
│   ├── services/                # Сервісний шар роботи з Prisma (league, team, player, match, dashboard)
│   ├── validations/             # Zod-схеми валідації (admin, catalog, fantasy, news, webhook)
│   ├── env.ts                   # Валідація змінних середовища
│   ├── liqpay.ts                # Криптографічна інтеграція LiqPay
│   ├── logger.ts                # Структурований JSON-логер
│   └── prisma.ts                # Singleton Prisma Client
├── types/next-auth.d.ts         # Типізовані розширення Session / JWT
├── __tests__/                   # 13 тест-сьютів (domain, services, actions, api, components)
├── scripts/collect-metrics.mjs  # Автоматичний колектор метрик якості
├── docs/
│   ├── 01-as-is-analysis.md     # Аудит вихідної системи
│   ├── 02-to-be-architecture.md # Цільова архітектура з Mermaid-діаграмами
│   ├── 03-metrics-before-after.md # Порівняння метрик До/Після
│   ├── 04-reengineering-log.md  # Трасування рефакторингів за Фаулером
│   ├── adr/                     # 5 Architecture Decision Records
│   └── metrics/                 # JSON-зліпки baseline.json та reengineered.json
├── server.ts                    # Кастомний HTTP + Socket.IO сервер із graceful shutdown
├── middleware.ts                # RBAC-захист приватних маршрутів
└── CHANGELOG.md                 # Історія версій та тегів
```
