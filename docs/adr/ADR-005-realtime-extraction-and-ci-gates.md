# ADR-005: Виділення рушія симуляції реального часу та суворі CI Quality Gates

- **Статус:** Прийнято (11.12.2026, 15.12.2026)
- **Етап / Теги:** `v0.1.0-hygiene-and-tooling`, `v0.3.0-architecture-services`, `v0.6.0-testing-and-qa`

## Контекст
1. У `server.ts` логіка симуляції live-матчів (`setInterval`) була жорстко вшита у HTTP/Socket.IO ініціалізацію без graceful shutdown, що унеможливлювало її тестування.
2. У `.github/workflows/ci.yml` крок ESLint мав `continue-on-error: true`, через що 252 помилки лінтера ігнорувалися.
3. Конфігурація Jest дублювалася в `package.json` і `jest.config.mjs`, а 3 із 6 тест-сьютів падали через ESM-імпорти (`lucide-react`) та відсутність Web `Request` у `jsdom`.

## Рішення
1. Винести симулятор у `lib/realtime/match-simulator.ts` із Dependency Injection (`prisma`, `io`, `random`) і додати обробку сигналів `SIGINT`/`SIGTERM` у `server.ts`.
2. Видалити дублікат конфігурації Jest із `package.json`, налаштувати `transformIgnorePatterns` і чесний `collectCoverageFrom` у `jest.config.mjs`.
3. Зробити етап `quality` у `.github/workflows/ci.yml` обов'язковим блокуючим гейтом (`typecheck` + `lint` + `jest --coverage`) перед `build` та `docker`.

## Наслідки
- Симулятор live-матчів покрито детермінованими юніт-тестами (90%+ statements).
- Усі **13 / 13** тест-сьютів (69 тестів) проходять стабільно за ~6 секунд.
- CI гарантує неможливість регресії за типами, лінтингом або тестами.
