import { Server as HttpServer } from 'http';
import { Server as SocketServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import { env } from '../config/env';
import { registerChatHandlers } from './handlers/chat.handler';
import { registerCallHandlers } from './handlers/call.handler';
import { registerNotesHandlers } from './handlers/notes.handler';

declare module 'socket.io' {
  interface Socket {
    userId: string;
    pairId: string | null;
  }
}

export function initializeSocket(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) return next(new Error('Unauthorized'));

      const payload = verifyAccessToken(token);
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: {
          pairAsOwner: { where: { status: 'ACTIVE' }, select: { id: true } },
          sentPairRequests: { where: { status: 'ACTIVE' }, select: { id: true } },
        },
      });

      if (!user) return next(new Error('User not found'));

      socket.userId = user.id;
      socket.pairId =
        user.pairAsOwner[0]?.id || user.sentPairRequests[0]?.id || null;

      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    logger.info(`Socket connected: ${socket.userId}`);

    await prisma.user.update({
      where: { id: socket.userId },
      data: { isOnline: true, lastSeen: new Date() },
    });

    if (socket.pairId) {
      socket.join(`pair:${socket.pairId}`);
      socket.to(`pair:${socket.pairId}`).emit('partner:online', { userId: socket.userId });
    }

    socket.join(`user:${socket.userId}`);

    registerChatHandlers(io, socket);
    registerCallHandlers(io, socket);
    registerNotesHandlers(io, socket);

    socket.on('typing:start', () => {
      if (socket.pairId) {
        socket.to(`pair:${socket.pairId}`).emit('typing:start', { userId: socket.userId });
      }
    });

    socket.on('typing:stop', () => {
      if (socket.pairId) {
        socket.to(`pair:${socket.pairId}`).emit('typing:stop', { userId: socket.userId });
      }
    });

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${socket.userId}`);
      await prisma.user.update({
        where: { id: socket.userId },
        data: { isOnline: false, lastSeen: new Date() },
      });

      if (socket.pairId) {
        socket.to(`pair:${socket.pairId}`).emit('partner:offline', {
          userId: socket.userId,
          lastSeen: new Date(),
        });
      }
    });
  });

  return io;
}
