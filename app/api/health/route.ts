import { NextResponse } from 'next/server';

/**
 * Health Check Endpoint
 * GET /api/health
 * 
 * Повертає стан застосунку для моніторингу та Docker HEALTHCHECK.
 * Використовується у pipeline для перевірки після деплою.
 * 
 * Відповідь 200 OK: застосунок здоровий
 * Відповідь 503 Service Unavailable: є проблеми
 */
export async function GET() {
  const startTime = Date.now();

  const checks: Record<string, { status: 'ok' | 'error'; message?: string }> = {};

  // ── Перевірка підключення до бази даних ────────────────────────────────
  try {
    // Динамічний імпорт Prisma щоб уникнути проблем при build без DATABASE_URL
    const { prisma } = await import('@/lib/prisma');
    await prisma.$queryRaw`SELECT 1`;
    checks.database = { status: 'ok' };
  } catch (error) {
    checks.database = {
      status: 'error',
      message: process.env.NODE_ENV === 'development'
        ? String(error)
        : 'Database connection failed',
    };
  }

  // ── Перевірка змінних середовища ─────────────────────────────────────
  const requiredEnvVars = ['NEXTAUTH_SECRET', 'NEXTAUTH_URL'];
  const missingEnvVars = requiredEnvVars.filter(v => !process.env[v]);
  checks.environment = missingEnvVars.length === 0
    ? { status: 'ok' }
    : { status: 'error', message: `Missing env vars: ${missingEnvVars.join(', ')}` };

  // ── Загальний статус ─────────────────────────────────────────────────
  const allHealthy = Object.values(checks).every(c => c.status === 'ok');
  const responseTime = Date.now() - startTime;

  const response = {
    status: allHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? '0.1.0',
    responseTime: `${responseTime}ms`,
    checks,
  };

  return NextResponse.json(response, {
    status: allHealthy ? 200 : 503,
    headers: {
      // Не кешувати health check відповідь
      'Cache-Control': 'no-store, no-cache',
    },
  });
}
