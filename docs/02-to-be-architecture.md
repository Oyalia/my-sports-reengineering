# Цільова архітектура системи після реінжинірингу (To-Be Architecture)

**Версія:** `v1.0.0-reengineered`  
**Репозиторій:** `Oyalia/my-sports-reengineering`

---

## 1. Шарувата архітектура (Layered Clean Architecture)

У результаті реінжинірингу система переведена з монолітної зв'язаної структури (де UI-компоненти напряму зверталися до Prisma, а Server Actions поєднували авторизацію, бізнес-логіку та SQL) на **чітку 5-шарову архітектуру**:

```mermaid
flowchart TB
    subgraph L1["1. Presentation Layer (App Router & UI Components)"]
        Pages["Server & Client Pages<br/>(app/matches, app/catalog, app/dashboard)"]
        Widgets["Modular SRP Components<br/>(components/matches/detail, players, team, league, dashboard)"]
        Boundaries["Resilience Boundaries<br/>(app/error.tsx, not-found.tsx, loading.tsx)"]
    end

    subgraph L2["2. Security & Transport Boundary"]
        MW["middleware.ts<br/>RBAC: /dashboard, /admin, /content, /favorites"]
        Headers["next.config.ts<br/>HTTP Security Headers"]
        Actions["Thin Server Actions & API Routes<br/>(actions/*, app/api/*)"]
        Guards["lib/auth/guards.ts<br/>requireAuth / requireAdmin / requireRole"]
        Zod["lib/validations/*<br/>Zod Contract Validation"]
    end

    subgraph L3["3. Application Service Layer"]
        Services["lib/services/*<br/>league, team, player, match, dashboard"]
        Realtime["lib/realtime/match-simulator.ts<br/>Injectable Live Simulation Engine"]
        LiqPay["lib/liqpay.ts<br/>timingSafeEqual + Prod Env Guard"]
    end

    subgraph L4["4. Pure Domain Layer (Zero Framework Dependencies)"]
        Domain["lib/domain/*<br/>match.ts | standings.ts | fantasy.ts | subscription.ts"]
    end

    subgraph L5["5. Infrastructure Layer"]
        Prisma["lib/prisma.ts (Singleton Pool + Conditional Logging)"]
        Config["lib/env.ts (Zod) & lib/logger.ts (Structured JSON)"]
        PG[("PostgreSQL (Neon)")]
        WS["server.ts (Socket.IO + Graceful Shutdown)"]
    end

    Pages --> Widgets
    Pages --> Actions
    MW --> Actions
    Actions --> Guards
    Actions --> Zod
    Actions --> Services
    Actions --> Domain
    Services --> Domain
    Services --> Prisma
    WS --> Realtime
    Realtime --> Domain
    Realtime --> Prisma
    LiqPay --> Domain
    Prisma --> PG
    Services --> Config
    Actions --> Config
```

---

## 2. Потік обробки захищеної бізнес-операції (Sequence Diagram)

На прикладі збереження Fantasy Dream Team (`actions/fantasy.ts`) та оплати Premium через LiqPay Webhook (`app/api/webhooks/liqpay/route.ts`):

```mermaid
sequenceDiagram
    actor User as Користувач
    participant UI as DreamTeamPage
    participant Action as saveFantasyTeam()
    participant Guard as requireAuth()
    participant Val as Zod + Domain Rules
    participant DB as PostgreSQL (Prisma)

    User->>UI: Натискає "Зберегти команду"
    UI->>Action: SaveFantasyTeamInput
    Action->>Guard: Перевірка сесії + проєкція користувача
    Guard-->>Action: AuthenticatedUser (або 401)
    Action->>Val: saveFantasyTeamSchema.safeParse()
    Action->>Val: validateFantasyRoster() (розмір, унікальність, капітан)
    Action->>DB: player.findMany(playerIds) -> marketValue
    Action->>Val: computePlayerFantasyPrice() + calculateRemainingBudget()
    alt Бюджет перевищено або дані підроблено
        Action-->>UI: { success: false, error: "Перевищено ліміт бюджету!" }
    else Усі інваріанти виконано
        Action->>DB: $transaction (create FantasyTeam + createMany FantasyPick)
        Action-->>UI: { success: true }
    end
```

---

## 3. Структура реінжинірованих модулів

| Каталог | Відповідальність | Ключові файли |
|---|---|---|
| `lib/domain/` | Чиста предметна логіка без зовнішніх залежностей | `match.ts`, `standings.ts`, `fantasy.ts`, `subscription.ts` |
| `lib/validations/` | Контрактні Zod-схеми вхідних даних | `admin.ts`, `auth.ts`, `catalog.ts`, `fantasy.ts`, `news.ts`, `webhook.ts` |
| `lib/auth/` | Централізована авторизація та RBAC | `guards.ts` |
| `lib/services/` | Доступ до БД, паралелізація запитів, мапінг | `league.service.ts`, `team.service.ts`, `player.service.ts`, `match.service.ts`, `dashboard.service.ts` |
| `lib/realtime/` | Тестований рушій live-симуляції матчів | `match-simulator.ts` |
| `types/` | Глобальні розширення типів | `next-auth.d.ts` |
| `components/matches/detail/` | Декомпозовані вкладки сторінки матчу | `MatchHeader.tsx`, `OverviewAndStandingsTabs.tsx`, `MatchStatsTab.tsx`, `MatchLineupsTab.tsx`, `MatchPredictionAndNewsTabs.tsx`, `MatchPrimitives.tsx` |
| `components/players/` | Декомпозовані секції профілю гравця | `PlayerHeroCard.tsx`, `PlayerAttributesSection.tsx`, `PlayerHistorySections.tsx`, `types.ts` |
| `components/dashboard/` | Роле-орієнтовані віджети кабінету | `DashboardRolePanels.tsx` |
| `docs/adr/` | Архітектурні рішення (ADR) | `ADR-001` .. `ADR-005` |
