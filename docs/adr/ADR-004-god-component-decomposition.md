# ADR-004: Декомпозиція God-компонентів за принципом SRP

- **Статус:** Прийнято (17.12.2026 – 18.12.2026)
- **Етап / Теги:** `v0.5.0-ui-decomposition`

## Контекст
У вихідній системі 4 файли перевищували 500 LOC, а найбільший компонент `app/matches/[id]/MatchDetailClient.tsx` мав **1 248 LOC** та цикломатичну складність **189**. Він одночасно керував WebSocket-підключенням, debug-таймером фейкових подій, 7 вкладками, обчисленням статистики та SVG-іконками. Аналогічна проблема спостерігалася на сторінках профілю гравця (760 LOC), команди (549 LOC), ліги (437 LOC) та дашборду (435 LOC).

## Рішення
Застосувати методи рефакторингу *Extract Component*, *Extract Function* та *Replace Temp with Query*:
- `MatchDetailClient.tsx` → `components/matches/detail/` (7 модулів: `types`, `MatchPrimitives`, `MatchHeader`, `OverviewAndStandingsTabs`, `MatchStatsTab`, `MatchLineupsTab`, `MatchPredictionAndNewsTabs`).
- `players/[playerId]/page.tsx` → `components/players/` (`types`, `PlayerHeroCard`, `PlayerAttributesSection`, `PlayerHistorySections`).
- `teams/[id]/page.tsx` → `components/team/TeamDetailTabs.tsx`.
- `leagues/[id]/page.tsx` → `components/league/LeagueDetailTabs.tsx`.
- `dashboard/page.tsx` → `components/dashboard/DashboardRolePanels.tsx`.
- Перевести локальне сховище обраного (`localStorage`) на React 19 `useSyncExternalStore` без синхронного `setState` у `useEffect`.

## Наслідки
- Максимальний розмір файлу зменшено з **1 248 LOC** до **≤ 360 LOC**.
- Максимальна цикломатична складність знижена з **189** більш ніж у 3 рази.
- Виправлено візуальні баги (`FormBadge` `W/L` колізія `"П"`, видалено debug-інтервал у production).
