import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Standalone output — необхідно для оптимізованого Docker образу.
   * 
   * Що це робить:
   *   Замість копіювання всього node_modules (500MB+) Next.js аналізує
   *   граф залежностей і копіює тільки необхідні файли.
   *   Результат: .next/standalone/ — мінімальний серверний bundle (~50MB).
   * 
   * Використовується у Dockerfile (STAGE 3: runner):
   *   COPY --from=builder /app/.next/standalone ./
   */
  output: "standalone",
};

export default nextConfig;
