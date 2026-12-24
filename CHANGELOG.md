# Changelog

Усі значущі зміни в процесі реінжинірингу платформи **MySports** (`Oyalia/my-sports` → `Oyalia/my-sports-reengineering`) документуються в цьому файлі відповідно до [Keep a Changelog](https://keepachangelog.com/uk/1.1.0/) та [Semantic Versioning](https://semver.org/).

---

## [v1.0.0-reengineered] — 2026-12-21
### Додано
- Повна документація реінжинірингу (`docs/01-as-is-analysis.md`, `docs/02-to-be-architecture.md`, `docs/03-metrics-before-after.md`, `docs/04-reengineering-log.md`).
- 5 Architecture Decision Records (`docs/adr/ADR-001` .. `ADR-005`).
- Фінальний зліпок метрик `docs/metrics/reengineered.json` та порівняльний звіт «До/Після».
- Стійкість сторінок із даними БД (`app/page.tsx`, `app/tier-list/page.tsx`) при збірці (`force-dynamic` + fallback) та виключення `coverage/**` із перевірок ESLint.

## [v0.6.0-testing-and-qa] — 2026-12-20
### Виправлено
- Виправлено Jest-середовище (`@jest-environment node`) для API route тестів webhook LiqPay.
- Усі 13/13 тест-сьютів (69 тестів) стабільно проходять (проти 3/6 на старті).

### Додано
- Регресійні тести безпеки (`__tests__/actions/admin-and-fantasy.test.ts`, розширені `__tests__/api/liqpay-webhook.test.ts`, `__tests__/domain/liqpay.test.ts`).
- Юніт-тести домену та валідаторів (`fantasy.test.ts`, `subscription.test.ts`, `validations.test.ts`).
- Юніт-тести сервісів (`auth-guards.test.ts`, `match-simulator.test.ts`, `catalog-services.test.ts`) та UI-компонентів (`MatchPrimitives.test.tsx`).

## [v0.5.0-ui-decomposition] — 2026-12-18
### Змінено
- Декомпозовано 5 God-компонентів: `MatchDetailClient.tsx` (1 248 → 169 LOC), `players/[playerId]/page.tsx` (760 → 189 LOC), `teams/[id]/page.tsx` (549 → 274 LOC), `leagues/[id]/page.tsx` (437 → 229 LOC), `dashboard/page.tsx` (435 → 105 LOC).
- Повністю усунуто явні використання `any` (172 → 0) та всі 388 проблем ESLint (252 помилки + 136 попереджень → 0).
- Переведено роботу з `localStorage` обраного на React 19 `useSyncExternalStore`.

### Виправлено
- Виправлено баг у `FormBadge` (`W` та `L` обидва рендерилися як `"П"` → тепер `"В"` / `"Н"` / `"П"`).
- Виправлено `PlayerCard` (`jerseyNumber` → `shirtNumber`).
- Видалено debug-інтервал випадкових подій із `MatchDetailClient.tsx`.

## [v0.4.0-security-hardening] — 2026-12-16
### Безпека
- `lib/liqpay.ts`: переведено перевірку підпису на `crypto.timingSafeEqual`, заборонено fallback-ключі у production.
- `app/api/webhooks/liqpay/route.ts`: додано Zod-валідацію payload, перевірку суми/валюти (`≥ 299 UAH`) та формату `order_id`.
- `middleware.ts`: розширено захист на `/dashboard`, `/admin`, `/content`, `/favorites` із перевіркою ролей.
- `actions/fantasy.ts`: впроваджено серверний перерахунок бюджету за даними БД замість довіри клієнту.
- `actions/admin.ts`: додано захист від самовидалення та самопониження ролі адміністратора.
- `next.config.ts`: додано HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

### Додано
- App Router межі відмовостійкості: `app/error.tsx`, `app/not-found.tsx`, `app/loading.tsx`.

## [v0.3.0-architecture-services] — 2026-12-15
### Змінено
- Створено централізовані RBAC-гарди (`lib/auth/guards.ts`) та контракт `ActionResult<T>`.
- Розбито монолітний `actions/catalog.ts` (542 LOC) на сервіси `lib/services/{league,team,player,match}.service.ts`.
- Винесено `lib/services/dashboard.service.ts` із консолідованим запитом користувача та безпечною проєкцією без паролів.
- Екстраговано рушій live-симуляції в `lib/realtime/match-simulator.ts`, додано graceful shutdown і env CORS у `server.ts`.

### Виправлено
- Виправлено runtime-баг у `actions/awards.ts` (`dateOfBirth` → `birthDate`).
- Виправлено `isUuid` баг пошуку `cuid()` ідентифікаторів та захищено запит `standings` при `seasonId === null`.

## [v0.2.0-domain-and-validation] — 2026-12-12
### Додано
- Чистий доменний шар `lib/domain/` (`match.ts`, `standings.ts`, `fantasy.ts`, `subscription.ts`).
- Централізовані Zod-схеми в `lib/validations/` (`admin.ts`, `catalog.ts`, `fantasy.ts`, `news.ts`, `webhook.ts`).

### Змінено
- Мігровано `__tests__/sports-domain.test.ts` із локальних копій функцій на реальні production-модулі.

## [v0.1.0-hygiene-and-tooling] — 2026-12-11
### Видалено
- Видалено скомпільований дубль `lib/prisma.js` та дубльовану конфігурацію Jest із `package.json`.

### Додано
- Розширення типів `types/next-auth.d.ts` (`id`, `role`, `tier`).
- Валідацію змінних оточення (`lib/env.ts`), структурований логер (`lib/logger.ts`), `.env.example`.

### Змінено
- Обмежено логування SQL-запитів Prisma у `lib/prisma.ts` лише opt-in режимом у development.
- Увімкнено суворі quality gates у `.github/workflows/ci.yml` (прибрано `continue-on-error: true`).

## [v0.0.0-baseline] — 2026-12-10
- Зафіксовано вихідний зріз `Oyalia/my-sports` (`1dc7307`) як базову точку реінжинірингу.
- Додано автоматичний колектор метрик `scripts/collect-metrics.mjs` та аудит `docs/01-as-is-analysis.md`.
