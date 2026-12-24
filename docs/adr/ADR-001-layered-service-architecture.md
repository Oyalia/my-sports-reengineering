# ADR-001: Перехід до шаруватої архітектури (Domain / Service / Action)

- **Статус:** Прийнято (14.12.2026)
- **Етап / Теги:** `v0.2.0-domain-and-validation`, `v0.3.0-architecture-services`

## Контекст
У вихідному коді (`v0.0.0-baseline`) бізнес-логіка, запити до Prisma, перевірка авторизації та кешування були змішані безпосередньо всередині UI-сторінок (`app/dashboard/page.tsx`) та монолітного файлу `actions/catalog.ts` (542 LOC). Юніт-тести в `__tests__/sports-domain.test.ts` дублювали функції локально, оскільки не існувало чистого доменного шару.

## Рішення
Впровадити чітке розділення відповідальностей (Separation of Concerns):
1. **Domain Layer (`lib/domain/`)** — чисті детерміновані функції без залежностей від React/Next.js/Prisma (`match.ts`, `standings.ts`, `fantasy.ts`, `subscription.ts`).
2. **Service Layer (`lib/services/`)** — інкапсульований доступ до даних та агрегація (`league.service.ts`, `team.service.ts`, `player.service.ts`, `match.service.ts`, `dashboard.service.ts`).
3. **Server Actions (`actions/`)** — тонкий фасад із перевіркою RBAC, валідацією Zod, кешуванням (`unstable_cache`) та інвалідацією (`revalidatePath`).

## Наслідки
- `actions/catalog.ts` зменшено з **542 LOC** до **~70 LOC**.
- Усунуто подвійний послідовний запит `prisma.user.findUnique` у `dashboard` та баг `isUuid` для `cuid()` ідентифікаторів.
- Доменний шар покрито юніт-тестами на **98.9%** без потреби в моках бази даних.
