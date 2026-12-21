export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  [key: string]: unknown;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  scope: string;
  message: string;
  context?: LogContext;
}

function serializeError(value: unknown): unknown {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: process.env.NODE_ENV === "production" ? undefined : value.stack,
    };
  }
  return value;
}

function normalizeContext(context?: LogContext): LogContext | undefined {
  if (!context) return undefined;
  const normalized: LogContext = {};
  for (const [key, value] of Object.entries(context)) {
    normalized[key] = serializeError(value);
  }
  return normalized;
}

function writeLog(entry: LogEntry): void {
  if (process.env.NODE_ENV === "test" && entry.level !== "error") {
    return;
  }

  const line =
    process.env.NODE_ENV === "production"
      ? JSON.stringify(entry)
      : `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.scope}] ${entry.message}${
          entry.context ? ` ${JSON.stringify(entry.context)}` : ""
        }`;

  if (entry.level === "error") {
    console.error(line);
  } else if (entry.level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export interface Logger {
  debug: (message: string, context?: LogContext) => void;
  info: (message: string, context?: LogContext) => void;
  warn: (message: string, context?: LogContext) => void;
  error: (message: string, context?: LogContext) => void;
}

export function createLogger(scope: string): Logger {
  const log = (level: LogLevel, message: string, context?: LogContext) => {
    writeLog({
      timestamp: new Date().toISOString(),
      level,
      scope,
      message,
      context: normalizeContext(context),
    });
  };

  return {
    debug: (message, context) => {
      if (process.env.NODE_ENV === "development") {
        log("debug", message, context);
      }
    },
    info: (message, context) => log("info", message, context),
    warn: (message, context) => log("warn", message, context),
    error: (message, context) => log("error", message, context),
  };
}

export const logger = createLogger("app");
