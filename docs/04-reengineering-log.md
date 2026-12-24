# Журнал реінжинірингу та каталог застосованих технік рефакторингу

Документ забезпечує повну трасованість (traceability) між виявленими дефектами з [`01-as-is-analysis.md`](./01-as-is-analysis.md), архітектурними рішеннями (`docs/adr/`), класичними техніками рефакторингу (за М. Фаулером), git-тегами та комітами.

---

## Хронологія етапів реінжинірингу (Git-теги)

| Етап | Git-тег | Період | Фокус змін |
|---|---|---|---|
| **0. Baseline** | `v0.0.0-baseline` | 10.12.2026 | Фіксація вихідного стану `Oyalia/my-sports`, скрипт автоматичного збору метрик `collect-metrics.mjs`, звіт As-Is |
| **1. Hygiene** | `v0.1.0-hygiene-and-tooling` | 11.12.2026 | Видалення `lib/prisma.js` та дубля Jest, типізація NextAuth, `lib/env.ts`, `lib/logger.ts`, суворі CI-гейти |
| **2. Domain** | `v0.2.0-domain-and-validation` | 12.12.2026 | Виділення чистого доменного шару `lib/domain/*`, Zod-схеми `lib/validations/*`, переведення тестів на реальний код |
| **3. Services** | `v0.3.0-architecture-services` | 14–15.12.2026 | Централізовані RBAC-гарди, сервіси каталогу та дашборду, екстракція `match-simulator.ts`, graceful shutdown |
| **4. Security** | `v0.4.0-security-hardening` | 16.12.2026 | `timingSafeEqual` у LiqPay, захист webhook від підміни суми, серверний бюджет Fantasy, self-protection адміна, middleware RBAC, HTTP security headers, `error/not-found/loading.tsx` |
| **5. UI & Types** | `v0.5.0-ui-decomposition` | 17–18.12.2026 | Декомпозиція 5 God-компонентів (`MatchDetailClient`, `PlayerProfilePage`, `TeamDetailPage`, `LeagueDetailPage`, `DashboardPage`), 172 → 0 `any`, 388 → 0 ESLint |
| **6. Testing** | `v0.6.0-testing-and-qa` | 19–20.12.2026 | Виправлення Jest ESM/Node середовищ, розширення до 13/13 сьютів (69 тестів), регресійні тести безпеки та сервісів |
| **7. Release** | `v1.0.0-reengineered` | 21.12.2026 | Збір фінальних метрик «ПІСЛЯ», ADR-001..005, порівняльний звіт «До/Після», README та CHANGELOG |

---

## Матриця трасованості (Smell → Refactoring → ADR → Тег)

| ID проблеми | Опис дефекту (As-Is) | Застосована техніка рефакторингу | ADR | Тег |
|---|---|---|---|---|
| **ARC-01** | Монолітний `actions/catalog.ts` (542 LOC) та змішання шарів | *Extract Module / Service Layer*, *Facade* | ADR-001 | `v0.3.0-architecture-services` |
| **ARC-02** | 172 явних `any`, `(session.user as any).id` | *Module Augmentation*, *Introduce Explicit Interface* | ADR-002 | `v0.1.0`, `v0.5.0` |
| **ARC-03** | `log: ["query"]` у production + дубль `lib/prisma.js` | *Remove Dead Code*, *Replace Hardcoded Config with Env* | ADR-005 | `v0.1.0-hygiene-and-tooling` |
| **ARC-04** | Дубль конфігу Jest + `continue-on-error: true` у CI | *Consolidate Configuration*, *Fail-Fast Quality Gate* | ADR-005 | `v0.1.0-hygiene-and-tooling` |
| **ARC-05** | Відсутні `error.tsx`, `not-found.tsx`, `loading.tsx` | *Introduce Error Boundary* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-01** | Fallback-ключі LiqPay + `===` замість `timingSafeEqual` | *Constant-Time Comparison*, *Fail-Closed Config* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-02** | Невалідований LiqPay webhook (підміна суми / order_id) | *Validate Input Contract (Zod)*, *Domain Rule Guard* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-03** | Довіра клієнтському `budget` у `actions/fantasy.ts` | *Server-Side Invariant Recomputation* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-04** | Відсутній захист від самовидалення/самопониження адміна | *Introduce Guard Clause* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-05** | `middleware.ts` захищає лише `/dashboard` | *Centralize Route Authorization* | ADR-003 | `v0.4.0-security-hardening` |
| **SEC-06** | `prisma.user.findMany()` без `select` у дашборді + дубль запиту | *Consolidate Query*, *Explicit Field Projection* | ADR-001, ADR-003 | `v0.3.0-architecture-services` |
| **SEC-07** | `CORS: "*"` у Socket.IO + відсутність HTTP security headers | *Externalize Config*, *Defense-in-Depth Headers* | ADR-003, ADR-005 | `v0.3.0`, `v0.4.0` |
| **BUG-01** | `where.dateOfBirth` замість `birthDate` у `actions/awards.ts` | *Replace Any with Prisma Type* | ADR-002 | `v0.3.0-architecture-services` |
| **BUG-02** | `FormBadge` показував `"П"` для перемоги і поразки | *Extract Pure Domain Function* (`getFormBadgeMeta`) | ADR-001, ADR-004 | `v0.2.0`, `v0.5.0` |
| **BUG-03** | `isUuid` блокував пошук за `cuid()` у каталозі + null `seasonId` | *Simplify Conditional*, *Guard Clause* | ADR-001 | `v0.3.0-architecture-services` |
| **BUG-04** | 3/6 падаючих тестів + самотестування локальних копій | *Migrate Tests to Production Code*, *Isolate Test Envs* | ADR-005 | `v0.2.0`, `v0.6.0` |
| **GOD-01** | `MatchDetailClient.tsx` (1 248 LOC, складність 189) | *Extract Component (x7)*, *Remove Debug Code* | ADR-004 | `v0.5.0-ui-decomposition` |
| **GOD-02** | `players/[playerId]/page.tsx` (760 LOC, складність 131) | *Extract Component (x4)*, *Introduce Parameter Object* | ADR-004 | `v0.5.0-ui-decomposition` |
| **GOD-03** | `teams/[id]/page.tsx` (549 LOC) & `leagues/[id]/page.tsx` (437 LOC) | *Extract Component*, *Parameterize Duplicate Logic* | ADR-004 | `v0.5.0-ui-decomposition` |
| **GOD-04** | `app/dashboard/page.tsx` (435 LOC) | *Extract Component*, *Delegate to Service* | ADR-001, ADR-004 | `v0.5.0-ui-decomposition` |
