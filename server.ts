import { createServer } from 'node:http';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(async () => {
  const { prisma } = await import('./lib/prisma');
  
  const httpServer = createServer(handler);

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  (global as any).io = io;

  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    socket.on('join-match', (matchId: string) => {
      const room = `match-${matchId}`;
      socket.join(room);
      console.log(`[Socket] ${socket.id} joined ${room}`);
    });

    socket.on('leave-match', (matchId: string) => {
      const room = `match-${matchId}`;
      socket.leave(room);
      console.log(`[Socket] ${socket.id} left ${room}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
    });
  });

  setInterval(async () => {
    try {
      const liveMatches = await prisma.match.findMany({
        where: { status: 'LIVE' },
        include: {
          homeTeam: { include: { players: true } },
          awayTeam: { include: { players: true } }
        }
      });

      for (const match of liveMatches) {
        let currentMinute = match.minute || 0;
        currentMinute += 1;

        if (currentMinute >= 90) {
          await prisma.match.update({
            where: { id: match.id },
            data: { status: 'FINISHED', minute: 90 }
          });
          
          await prisma.matchResult.upsert({
            where: { matchId: match.id },
            update: {
              homeScore: match.homeScore || 0,
              awayScore: match.awayScore || 0,
              winner: (match.homeScore || 0) > (match.awayScore || 0) ? 'HOME' : ((match.homeScore || 0) < (match.awayScore || 0) ? 'AWAY' : 'DRAW')
            },
            create: {
              matchId: match.id,
              homeScore: match.homeScore || 0,
              awayScore: match.awayScore || 0,
              winner: (match.homeScore || 0) > (match.awayScore || 0) ? 'HOME' : ((match.homeScore || 0) < (match.awayScore || 0) ? 'AWAY' : 'DRAW')
            }
          });
          
          io.to(`match-${match.id}`).emit('match-finished', { matchId: match.id });
          console.log(`[Socket] Match ${match.id} finished.`);
          continue;
        }

        await prisma.match.update({
          where: { id: match.id },
          data: { minute: currentMinute }
        });

        io.to(`match-${match.id}`).emit('time-update', { matchId: match.id, minute: currentMinute });

        // Reduced frequency overall (10% chance per tick)
        if (Math.random() < 0.10) {
          const isHome = Math.random() > 0.5;
          const team = isHome ? match.homeTeam : match.awayTeam;
          const players = team.players;
          const player = players.length > 0 ? players[Math.floor(Math.random() * players.length)] : null;
          
          if (!player) continue;

          const randType = Math.random();
          let type: "GOAL" | "YELLOW_CARD" | "RED_CARD" | "SUBSTITUTION" = "YELLOW_CARD";
          
          if (randType < 0.1) {
            // Goals are rarer now (10% of the 10% events)
            type = "GOAL";
          } else if (randType < 0.5) {
            type = "YELLOW_CARD";
          } else if (randType < 0.6) {
            type = "RED_CARD";
          } else {
            type = "SUBSTITUTION";
          }

          let homeScore = match.homeScore || 0;
          let awayScore = match.awayScore || 0;

          if (type === "GOAL") {
            if (isHome) homeScore++; else awayScore++;
            await prisma.match.update({
              where: { id: match.id },
              data: { homeScore, awayScore }
            });
          }

          const dbEvent = await prisma.matchEvent.create({
            data: {
              matchId: match.id,
              type,
              minute: currentMinute,
              team: isHome ? "HOME" : "AWAY",
              playerId: player.id,
              playerName: player.name,
              detail: type === "SUBSTITUTION" ? "Заміна" : undefined
            }
          });

          io.to(`match-${match.id}`).emit('live-event', {
            id: dbEvent.id,
            matchId: match.id,
            type,
            team: isHome ? "HOME" : "AWAY",
            minute: currentMinute,
            playerName: player.name,
            timestamp: dbEvent.createdAt.toISOString(),
            homeScore,
            awayScore
          });
          console.log(`[Socket] Simulated ${type} by ${player.name} in match ${match.id} at ${currentMinute}'`);
        }
      }
    } catch (e) {
      console.error("[Socket] Match simulation error:", e);
    }
  }, 10000);

  httpServer.once('error', (err) => {
    console.error('[Server Error]', err);
    process.exit(1);
  }).listen(port, () => {
    console.log(`> Custom WebSocket Server ready on http://${hostname}:${port}`);
  });
});
