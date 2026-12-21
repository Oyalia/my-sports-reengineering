import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

/** @type {import('jest').Config} */
const config = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: ["**/__tests__/**/*.test.{ts,tsx}"],
  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageProvider: "v8",
  collectCoverageFrom: [
    "lib/**/*.ts",
    "actions/**/*.ts",
    "!**/*.d.ts",
    "!lib/mock-data.ts",
    "!lib/news-data.ts",
    "!lib/players-extended-data.ts",
    "!lib/prisma.ts",
    "!lib/socket.ts",
    "!lib/hooks.ts",
  ],
  coverageReporters: ["text", "text-summary", "lcov", "json-summary"],
};

const asyncConfig = createJestConfig(config);

export default async function jestConfig() {
  const resolved = await asyncConfig();
  resolved.transformIgnorePatterns = [
    "/node_modules/(?!(lucide-react|date-fns|@radix-ui|clsx|tailwind-merge)/)",
    "^.+\\.module\\.(css|sass|scss)$",
  ];
  return resolved;
}
