# ADR-002: Сувора типізація TypeScript (0 `any`) та контрактна валідація Zod

- **Статус:** Прийнято (12.12.2026 – 18.12.2026)
- **Етап / Теги:** `v0.1.0-hygiene-and-tooling`, `v0.2.0-domain-and-validation`, `v0.5.0-ui-decomposition`

## Контекст
Базовий аудит зафіксував **172 явних використання `any`** (204 порушення `@typescript-eslint/no-explicit-any`). Відсутність типізації приховувала реальні runtime-баги — зокрема `where.dateOfBirth` у `actions/awards.ts` (хоча в схемі Prisma поле називається `birthDate`) та `player.jerseyNumber` замість `shirtNumber` у `app/catalog/players/page.tsx`. Крім того, Server Actions та API routes приймали невалідовані параметри.

## Рішення
1. Додати module augmentation `types/next-auth.d.ts` для типізації `session.user.id`, `role`, `tier`.
2. Централізувати всі вхідні контракти в `lib/validations/` на базі **Zod** (`admin.ts`, `auth.ts`, `catalog.ts`, `fantasy.ts`, `news.ts`, `webhook.ts`) та валідацію змінних оточення в `lib/env.ts`.
3. Повністю замінити `any` на явні інтерфейси (`MatchDetailData`, `PlayerExtendedData`, `Prisma.*WhereInput`, типізовані Recharts tooltips).

## Наслідки
- Явних `any`: **172 → 0** (`-100%`).
- Виявлено й виправлено 2 приховані runtime-дефекти (`dateOfBirth → birthDate`, `jerseyNumber → shirtNumber`).
- Помилки та попередження ESLint знижено з **388 → 0**.
