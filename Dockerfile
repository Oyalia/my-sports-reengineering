# ─── Dockerfile для MySports Analytics Platform ──────────────────────────────
# Технологія: Multi-stage build (багатоетапна збірка)
# Переваги: зменшення розміру фінального образу з ~1.5GB до ~200MB
#           шляхом відокремлення build-залежностей від runtime
# ─────────────────────────────────────────────────────────────────────────────

# ╔══════════════════════════════════════════════════════════════════════╗
# ║  STAGE 1: deps — встановлення залежностей                          ║
# ╚══════════════════════════════════════════════════════════════════════╝
# Версія Node.js — передається через --build-arg NODE_VERSION=20 у пиплайні
# Дефолт: 20 (LTS)
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine AS deps

# Встановлення системних залежностей для компіляції native модулів
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Копіюємо ТІЛЬКИ package files — Docker кешує цей шар
# Якщо package.json не змінився → npm ci береться з кешу (швидше!)
COPY package.json package-lock.json ./

# npm ci — точне встановлення за package-lock.json
# --ignore-scripts пропускає postinstall (prisma generate), який виконається у STAGE 2 після COPY . .
RUN npm ci --prefer-offline --ignore-scripts


# ╔══════════════════════════════════════════════════════════════════════╗
# ║  STAGE 2: builder — компіляція TypeScript + збірка Next.js         ║
# ╚══════════════════════════════════════════════════════════════════════╝
# NODE_VERSION передається автоматично між стадіями (заданий вище)
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine AS builder

WORKDIR /app

# Копіюємо node_modules зі STAGE 1 (deps)
COPY --from=deps /app/node_modules ./node_modules

# Копіюємо весь вихідний код
COPY . .

# Prisma: генерація клієнта з schema.prisma
# Потрібно перед build щоб TypeScript знав типи Prisma
RUN DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mysports" npx prisma generate

# Аргументи збірки — передаються через --build-arg у docker build / CI pipeline
# Значення беруться з GitLab/GitHub Variables (NEXT_PUBLIC_APP_URL)
# Без fallback: якщо не передано — Next.js використає порожнє значення
# (це виявляє помилку конфігурації раніше, ніж hardcoded localhost)
ARG NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL

# NEXT_TELEMETRY_DISABLED=1 → вимкнути телеметрію Next.js при збірці
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Збірка Next.js застосунку
# Результат: папка .next/ з оптимізованим production bundleм
RUN DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mysports" \
    NEXTAUTH_SECRET="docker-build-placeholder-secret-32chars" \
    npm run build


# ╔══════════════════════════════════════════════════════════════════════╗
# ║  STAGE 3: runner — мінімальний production образ                    ║
# ╚══════════════════════════════════════════════════════════════════════╝
# NODE_VERSION передається між стадіями
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine AS runner

# Встановлення curl для health check
RUN apk add --no-cache curl

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Безпека: створити non-root користувача
# Запуск від root — погана практика безпеки
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Копіюємо тільки необхідні файли зі stage builder:
# - public/ → статичні файли (зображення, шрифти)
# - .next/static/ → скомпільовані JS/CSS (клієнтська частина)
# - .next/standalone/ → мінімальний серверний bundle (без node_modules!)
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Копіюємо Prisma схему (потрібна для runtime запитів)
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Переключаємось на non-root користувача
USER nextjs

# Порт — задається через -e PORT=3000 при docker run
# або береться з .env файлу (--env-file .env.local)
# Дефолт: 3000 (стандартний порт Next.js)
EXPOSE ${PORT:-3000}

# ENV PORT і HOSTNAME — можуть бути перевизначені через docker run -e PORT=...
ENV PORT=${PORT:-3000}
ENV HOSTNAME="0.0.0.0"

# Health check — Docker буде перевіряти що застосунок живий
# --interval=30s → перевіряти кожні 30 секунд
# --timeout=10s  → вважати unhealthy якщо не відповів за 10 секунд
# --retries=3    → 3 спроби перед позначенням як unhealthy
# Shell form (не exec form) — щоб $PORT розгорнувся зі змінної середовища
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:${PORT}/api/health || exit 1

# Запуск Next.js standalone server
CMD ["node", "server.js"]
