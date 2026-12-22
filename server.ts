import { createServer } from "node:http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { getAllowedCorsOrigin, getEnv } from "./lib/env";
import { createLogger } from "./lib/logger";
import { startLiveMatchSimulator } from "./lib/realtime/match-simulator";

const log = createLogger("server");
const env = getEnv();
const dev = env.NODE_ENV !== "production";
const hostname = "localhost";
const port = env.PORT;

const globalForSocket = globalThis as unknown as { io?: SocketIOServer };

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(async () => {
  const { prisma } = await import("./lib/prisma");
  const httpServer = createServer(handler);

  const corsOrigin = getAllowedCorsOrigin();
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: corsOrigin,
      methods: ["GET", "POST"],
    },
  });

  globalForSocket.io = io;

  io.on("connection", (socket) => {
    log.debug("Socket connected", { socketId: socket.id });

    socket.on("join-match", (matchId: string) => {
      if (!matchId || typeof matchId !== "string") return;
      const room = `match-${matchId}`;
      void socket.join(room);
      log.debug("Socket joined room", { socketId: socket.id, room });
    });

    socket.on("leave-match", (matchId: string) => {
      if (!matchId || typeof matchId !== "string") return;
      const room = `match-${matchId}`;
      void socket.leave(room);
      log.debug("Socket left room", { socketId: socket.id, room });
    });

    socket.on("disconnect", () => {
      log.debug("Socket disconnected", { socketId: socket.id });
    });
  });

  const stopSimulator = startLiveMatchSimulator(prisma, io);

  const shutdown = (signal: string) => {
    log.info("Shutting down server gracefully", { signal });
    stopSimulator();
    io.close();
    httpServer.close(() => {
      void prisma.$disconnect().finally(() => process.exit(0));
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  httpServer
    .once("error", (error) => {
      log.error("HTTP server error", { error });
      process.exit(1);
    })
    .listen(port, () => {
      log.info("Custom WebSocket server ready", { url: `http://${hostname}:${port}`, corsOrigin });
    });
});
