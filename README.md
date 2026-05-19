# MySports — Інформаційна система аналітики спортивних даних

[![Pipeline Status](https://git.ztu.edu.ua/svystanyuk-nazariy/my-sports/badges/main/pipeline.svg)](https://git.ztu.edu.ua/svystanyuk-nazariy/my-sports/-/pipelines)
[![Coverage](https://git.ztu.edu.ua/svystanyuk-nazariy/my-sports/badges/main/coverage.svg)](https://git.ztu.edu.ua/svystanyuk-nazariy/my-sports/-/jobs)
[![CI/CD](https://github.com/svystanyuk-nazariy/my-sports/actions/workflows/ci.yml/badge.svg)](https://github.com/svystanyuk-nazariy/my-sports/actions)

---

## Опис проекту

Багатофункціональна платформа для збору, обробки та візуалізації спортивної аналітики. Система підтримує мультиспортивну архітектуру (футбол, баскетбол, теніс, хокей тощо) і надає користувачам можливість стежити за матчами, командами та гравцями у реальному часі.

## Живий застосунок

🌐 **URL:** *(буде додано після деплою)*

## Технологічний стек

| Компонент | Технологія |
|-----------|-----------|
| Frontend / SSR | Next.js 16 + TypeScript |
| UI Components | shadcn/ui + Tailwind CSS v4 |
| Автентифікація | NextAuth.js (credentials + JWT) |
| ORM | Prisma 7 |
| База даних | PostgreSQL (Neon) |
| CI/CD | GitLab CI/CD + GitHub Actions |
| Контейнеризація | Docker (multi-stage build) |
| Тестування | Jest + ts-jest |

---

## Швидкий старт

```bash
# 1. Клонування
git clone https://git.ztu.edu.ua/svystanyuk-nazariy/my-sports.git
cd my-sports

# 2. Встановлення залежностей
npm install

# 3. Налаштування середовища
cp .env.example .env.local
# Відредагуйте .env.local: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL

# 4. Генерація Prisma клієнта + міграції
npx prisma generate
npx prisma migrate dev

# 5. Наповнення тестовими даними
npm run db:seed

# 6. Запуск dev сервера
npm run dev
# Відкрийте: http://localhost:3000
```

## Запуск тестів

```bash
# Запустити всі юніт-тести
npm test

# З генерацією coverage звіту (HTML у ./coverage/)
npm run test:coverage

# Watch режим (для розробки)
npm run test:watch
```

## Docker

```bash
# Збірка образу
# NODE_VERSION і NEXT_PUBLIC_APP_URL беруться зі змінних оточення
docker build \
  --build-arg NODE_VERSION=${NODE_VERSION:-20} \
  --build-arg NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
  -t mysports:latest .

# Запуск контейнера через env-file (рекомендовано)
# .env.local містить: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, PORT тощо
docker run -d \
  --name mysports \
  -p ${PORT:-3000}:${PORT:-3000} \
  --env-file .env.local \
  mysports:latest

# Перевірка health check
curl http://localhost:${PORT:-3000}/api/health
```

---

## CI/CD Pipeline

Pipeline складається з **4 послідовних етапів**:

```
push → build → test → docker → deploy
                ↓
           (тести впали = pipeline зупиняється, деплою немає)
```

| Етап | Що виконується |
|------|---------------|
| **build** | `npm ci` → `tsc --noEmit` → `prisma generate` → `next build` |
| **test** | `jest --coverage` + ESLint + `npm audit` |
| **docker** | `docker build` → push до GitLab Container Registry |
| **deploy** | Deploy Hook (тільки гілка `main`) |

### Гілкова стратегія

```
main ──────────────────────────────────────────► (production)
  │
develop ────────────────────────────────────────► (staging)
  │
feature/назва ──────────────────► (merge → develop)
fix/назва ───────────────────────► (merge → develop)
```

**Правило:** у `main` потрапляє тільки стабільний код через Merge Request з `develop`.

---

## Структура проекту

```
my-sports/
├── app/                    ← Next.js App Router
│   ├── api/
│   │   ├── auth/          ← NextAuth.js endpoints
│   │   └── health/        ← Health check endpoint
│   ├── dashboard/         ← Dashboard сторінка
│   ├── matches/           ← Сторінка матчів
│   ├── login/             ← Авторизація
│   └── register/          ← Реєстрація
├── components/            ← React компоненти
├── lib/                   ← Утиліти (prisma client, auth)
├── actions/               ← Next.js Server Actions
├── prisma/
│   ├── schema.prisma      ← Схема бази даних
│   └── seed.ts            ← Тестові дані
├── __tests__/
│   └── sports-domain.test.ts ← Юніт-тести (Jest)
├── .github/
│   └── workflows/
│       ├── ci.yml         ← GitHub Actions pipeline
│       └── sync-from-gitlab.yml ← Синхронізація GitLab → GitHub
├── .gitlab-ci.yml         ← GitLab CI/CD pipeline
├── Dockerfile             ← Multi-stage Docker build
├── next.config.ts         ← Next.js конфігурація (standalone)
└── README.md              ← Цей файл
```

---

## API Endpoints

| Метод | URL | Опис |
|-------|-----|------|
| `GET` | `/api/health` | Health check (стан застосунку + БД) |
| `POST` | `/api/auth/signin` | Вхід (NextAuth.js) |
| `POST` | `/api/auth/signout` | Вихід |

### Приклад відповіді `/api/health`

```json
{
  "status": "healthy",
  "timestamp": "2025-05-04T21:00:00.000Z",
  "version": "0.1.0",
  "responseTime": "12ms",
  "checks": {
    "database": { "status": "ok" },
    "environment": { "status": "ok" }
  }
}
```
