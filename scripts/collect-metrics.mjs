#!/usr/bin/env node
/**
 * Automated Software Quality & Reengineering Metrics Collector
 * Usage:
 *   node scripts/collect-metrics.mjs [label] [--skip-slow]
 *
 * Writes JSON snapshot to docs/metrics/<label>.json
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const label = args.find((a) => !a.startsWith("--")) || "snapshot";
const skipSlow = args.includes("--skip-slow");

const SOURCE_DIRS = ["app", "actions", "components", "lib", "store", "types"];
const ROOT_SOURCE_FILES = ["server.ts", "middleware.ts"];

function collectFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, acc);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      acc.push(fullPath);
    }
  }
  return acc;
}

function estimateCyclomaticComplexity(source) {
  const stripped = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*/g, "")
    .replace(/(["'`])(?:\\.|(?!\1)[^\\\n])*\1/g, '""');

  const branchPatterns = [
    /\bif\s*\(/g,
    /\belse\s+if\s*\(/g,
    /\bfor\s*\(/g,
    /\bwhile\s*\(/g,
    /\bcase\s+[^:]+:/g,
    /\bcatch\s*(\(|\{)/g,
    /&&/g,
    /\|\|/g,
    /\?\?/g,
    /\?[^?:.\n]+:/g,
  ];

  let decisions = 0;
  for (const pattern of branchPatterns) {
    const matches = stripped.match(pattern);
    if (matches) decisions += matches.length;
  }
  return 1 + decisions;
}

function analyzeSourceFiles() {
  const files = [];
  for (const dir of SOURCE_DIRS) {
    collectFiles(path.join(ROOT, dir), files);
  }
  for (const rootFile of ROOT_SOURCE_FILES) {
    const full = path.join(ROOT, rootFile);
    if (fs.existsSync(full)) files.push(full);
  }

  const perFile = files.map((filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");
    const lines = raw.split(/\r?\n/);
    const codeLines = lines.filter((line) => {
      const t = line.trim();
      return t.length > 0 && !t.startsWith("//") && !t.startsWith("*") && !t.startsWith("/*");
    }).length;

    const explicitAny = (raw.match(/(:\s*any\b|\bas\s+any\b|<any>)/g) || []).length;
    const consoleCalls = (raw.match(/console\.(log|error|warn|debug|info)\s*\(/g) || []).length;
    const tsSuppressions = (raw.match(/@ts-(ignore|expect-error|nocheck)/g) || []).length;
    const complexity = estimateCyclomaticComplexity(raw);

    return {
      file: path.relative(ROOT, filePath).replace(/\\/g, "/"),
      loc: lines.length,
      codeLoc: codeLines,
      explicitAny,
      consoleCalls,
      tsSuppressions,
      complexity,
    };
  });

  const totalLoc = perFile.reduce((s, f) => s + f.loc, 0);
  const totalCodeLoc = perFile.reduce((s, f) => s + f.codeLoc, 0);
  const totalAny = perFile.reduce((s, f) => s + f.explicitAny, 0);
  const totalConsole = perFile.reduce((s, f) => s + f.consoleCalls, 0);
  const totalSuppressions = perFile.reduce((s, f) => s + f.tsSuppressions, 0);
  const totalComplexity = perFile.reduce((s, f) => s + f.complexity, 0);

  const byLoc = [...perFile].sort((a, b) => b.loc - a.loc);
  const byComplexity = [...perFile].sort((a, b) => b.complexity - a.complexity);

  return {
    sourceFiles: perFile.length,
    totalLoc,
    totalCodeLoc,
    avgFileLoc: perFile.length ? Number((totalLoc / perFile.length).toFixed(1)) : 0,
    maxFileLoc: byLoc[0]?.loc ?? 0,
    maxFilePath: byLoc[0]?.file ?? "",
    filesOver300Loc: perFile.filter((f) => f.loc > 300).length,
    filesOver500Loc: perFile.filter((f) => f.loc > 500).length,
    explicitAnyCount: totalAny,
    consoleCallCount: totalConsole,
    tsSuppressionCount: totalSuppressions,
    avgCyclomaticComplexity: perFile.length ? Number((totalComplexity / perFile.length).toFixed(1)) : 0,
    maxCyclomaticComplexity: byComplexity[0]?.complexity ?? 0,
    maxComplexityPath: byComplexity[0]?.file ?? "",
    largestFiles: byLoc.slice(0, 10).map(({ file, loc, explicitAny, complexity }) => ({
      file,
      loc,
      explicitAny,
      complexity,
    })),
    mostComplexFiles: byComplexity.slice(0, 10).map(({ file, complexity, loc }) => ({
      file,
      complexity,
      loc,
    })),
  };
}

function runEslintMetrics() {
  try {
    let stdout = "";
    try {
      stdout = execSync("npx eslint . --format json", {
        cwd: ROOT,
        encoding: "utf8",
        maxBuffer: 50 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (err) {
      stdout = err.stdout?.toString() || "[]";
    }

    const startIdx = stdout.indexOf("[");
    const endIdx = stdout.lastIndexOf("]");
    const jsonText = startIdx >= 0 && endIdx >= startIdx ? stdout.slice(startIdx, endIdx + 1) : "[]";
    const results = JSON.parse(jsonText);

    let errors = 0;
    let warnings = 0;
    const ruleCounts = {};

    for (const fileResult of results) {
      errors += fileResult.errorCount || 0;
      warnings += fileResult.warningCount || 0;
      for (const msg of fileResult.messages || []) {
        const rule = msg.ruleId || "parse-error";
        ruleCounts[rule] = (ruleCounts[rule] || 0) + 1;
      }
    }

    const topRules = Object.entries(ruleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([rule, count]) => ({ rule, count }));

    return {
      eslintErrors: errors,
      eslintWarnings: warnings,
      eslintTotalProblems: errors + warnings,
      topRules,
    };
  } catch (err) {
    return {
      eslintErrors: -1,
      eslintWarnings: -1,
      eslintTotalProblems: -1,
      error: String(err),
    };
  }
}

function runTypecheckMetrics() {
  try {
    execSync("npx tsc --noEmit --incremental false", {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { typecheckPassed: true, typecheckErrors: 0 };
  } catch (err) {
    const out = (err.stdout?.toString() || "") + (err.stderr?.toString() || "");
    const matches = out.match(/error TS\d+:/g) || [];
    return { typecheckPassed: false, typecheckErrors: matches.length || 1 };
  }
}

function runJestMetrics() {
  const reportFile = path.join(ROOT, ".jest-metrics-tmp.json");
  try {
    try {
      execSync(
        `npx jest --config jest.config.mjs --coverage --coverageReporters=json-summary --json --outputFile="${reportFile}"`,
        {
          cwd: ROOT,
          encoding: "utf8",
          maxBuffer: 20 * 1024 * 1024,
          stdio: ["ignore", "pipe", "pipe"],
        }
      );
    } catch {
      // Jest exits with code 1 when tests fail; outputFile is still written.
    }

    let suitesTotal = 0;
    let suitesPassed = 0;
    let suitesFailed = 0;
    let testsTotal = 0;
    let testsPassed = 0;
    let testsFailed = 0;

    if (fs.existsSync(reportFile)) {
      const data = JSON.parse(fs.readFileSync(reportFile, "utf8"));
      suitesTotal = data.numTotalTestSuites ?? 0;
      suitesPassed = data.numPassedTestSuites ?? 0;
      suitesFailed = data.numFailedTestSuites ?? 0;
      testsTotal = data.numTotalTests ?? 0;
      testsPassed = data.numPassedTests ?? 0;
      testsFailed = data.numFailedTests ?? 0;
      fs.unlinkSync(reportFile);
    }

    const covPath = path.join(ROOT, "coverage", "coverage-summary.json");
    let coverage = null;
    if (fs.existsSync(covPath)) {
      const cov = JSON.parse(fs.readFileSync(covPath, "utf8"));
      if (cov.total) {
        coverage = {
          statements: cov.total.statements?.pct ?? 0,
          branches: cov.total.branches?.pct ?? 0,
          functions: cov.total.functions?.pct ?? 0,
          lines: cov.total.lines?.pct ?? 0,
        };
      }
    }

    return {
      testSuitesTotal: suitesTotal,
      testSuitesPassed: suitesPassed,
      testSuitesFailed: suitesFailed,
      testsTotal,
      testsPassed,
      testsFailed,
      coverage,
    };
  } catch (err) {
    if (fs.existsSync(reportFile)) fs.unlinkSync(reportFile);
    return { error: String(err) };
  }
}

function analyzeArchitectureChecks() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const nextConfig = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
  const ciPath = path.join(ROOT, ".github", "workflows", "ci.yml");
  const ciContent = fs.existsSync(ciPath) ? fs.readFileSync(ciPath, "utf8") : "";

  return {
    hasDomainLayer: fs.existsSync(path.join(ROOT, "lib", "domain")),
    hasServiceLayer: fs.existsSync(path.join(ROOT, "lib", "services")),
    hasRbacGuards: fs.existsSync(path.join(ROOT, "lib", "auth", "guards.ts")),
    hasEnvValidation: fs.existsSync(path.join(ROOT, "lib", "env.ts")),
    hasStructuredLogger: fs.existsSync(path.join(ROOT, "lib", "logger.ts")),
    hasNextAuthTypes: fs.existsSync(path.join(ROOT, "types", "next-auth.d.ts")),
    hasRealtimeModule: fs.existsSync(path.join(ROOT, "lib", "realtime", "match-simulator.ts")),
    hasErrorBoundary: fs.existsSync(path.join(ROOT, "app", "error.tsx")),
    hasNotFoundPage: fs.existsSync(path.join(ROOT, "app", "not-found.tsx")),
    hasSecurityHeaders: /headers\s*\(/.test(nextConfig),
    hasStrictCiLintGate: ciContent.length > 0 && !/continue-on-error:\s*true/.test(ciContent),
    hasDuplicatePrismaJs: fs.existsSync(path.join(ROOT, "lib", "prisma.js")),
    hasDuplicateJestConfig: Boolean(pkg.jest) && fs.existsSync(path.join(ROOT, "jest.config.mjs")),
    adrCount: fs.existsSync(path.join(ROOT, "docs", "adr"))
      ? fs.readdirSync(path.join(ROOT, "docs", "adr")).filter((f) => f.endsWith(".md")).length
      : 0,
  };
}

function getGitInfo() {
  try {
    const commit = execSync("git rev-parse --short HEAD", { cwd: ROOT, encoding: "utf8" }).trim();
    const branch = execSync("git rev-parse --abbrev-ref HEAD", { cwd: ROOT, encoding: "utf8" }).trim();
    return { commit, branch };
  } catch {
    return { commit: "unknown", branch: "unknown" };
  }
}

console.log(`[metrics] Collecting metrics for "${label}"...`);
const source = analyzeSourceFiles();
const architecture = analyzeArchitectureChecks();
const git = getGitInfo();

const eslint = skipSlow ? null : runEslintMetrics();
const typecheck = skipSlow ? null : runTypecheckMetrics();
const tests = skipSlow ? null : runJestMetrics();

const snapshot = {
  label,
  collectedAt: new Date().toISOString(),
  git,
  source,
  eslint,
  typecheck,
  tests,
  architecture,
};

const outDir = path.join(ROOT, "docs", "metrics");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${label}.json`);
fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2) + "\n", "utf8");

console.log(`[metrics] Saved snapshot to ${path.relative(ROOT, outFile)}`);
console.log(
  JSON.stringify(
    {
      files: source.sourceFiles,
      totalLoc: source.totalLoc,
      maxFileLoc: source.maxFileLoc,
      filesOver300Loc: source.filesOver300Loc,
      filesOver500Loc: source.filesOver500Loc,
      explicitAny: source.explicitAnyCount,
      avgComplexity: source.avgCyclomaticComplexity,
      maxComplexity: source.maxCyclomaticComplexity,
      eslintErrors: eslint?.eslintErrors,
      eslintWarnings: eslint?.eslintWarnings,
      typecheckPassed: typecheck?.typecheckPassed,
      testSuites: tests ? `${tests.testSuitesPassed}/${tests.testSuitesTotal}` : "skipped",
      tests: tests ? `${tests.testsPassed}/${tests.testsTotal}` : "skipped",
      coverageLines: tests?.coverage?.lines ?? null,
    },
    null,
    2
  )
);
