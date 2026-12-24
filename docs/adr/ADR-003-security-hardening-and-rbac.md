# ADR-003: Посилення безпеки (RBAC, LiqPay, Server-Side Invariants, HTTP Headers)

- **Статус:** Прийнято (16.12.2026)
- **Етап / Теги:** `v0.4.0-security-hardening`

## Контекст
Аналіз As-Is виявив 7 критичних вразливостей:
- Порівняння підпису LiqPay через `===` та захардкоджені fallback-ключі у production.
- Відсутність перевірки суми, валюти та формату `order_id` у LiqPay webhook.
- Довіра клієнтському значенню `budget` при збереженні fantasy-команди.
- Можливість самовидалення або самопониження адміністратора.
- Відсутність захисту `/admin/*`, `/content/*`, `/favorites` у `middleware.ts`.
- Вибірка `prisma.user.findMany()` без `select` у дашборді (потрапляння хешів паролів у пам'ять).
- Wildcard `cors: { origin: "*" }` у Socket.IO та відсутність HTTP security headers.

## Рішення
1. Централізувати перевірки доступу в `lib/auth/guards.ts` (`requireAuth`, `requireRole`, `requireAdmin`, `requireOwnerOrAdmin`) і розширити `middleware.ts` із перевіркою ролей.
2. Перевести `verifyLiqPaySignature` на `crypto.timingSafeEqual`, заборонити fallback-ключі у production, валідувати суму/валюту/схему webhook.
3. Перераховувати fantasy-бюджет на сервері за `player.marketValue` у БД та додати перевірки self-protection в `actions/admin.ts`.
4. Додати security headers у `next.config.ts` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) та App Router межі відмовостійкості (`error.tsx`, `not-found.tsx`, `loading.tsx`).

## Наслідки
- Усі 7 безпекових знахідок (SEC-01..SEC-07) закрито та покрито регресійними тестами безпеки.
