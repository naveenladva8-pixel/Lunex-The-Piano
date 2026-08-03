import { Server, Socket } from 'socket.io';
import { messageService } from '../../services/message.service';
import { logger } from '../../utils/logger';

export function registerChatHandlers(io: Server, socket: Socket) {
  socket.on('message:send', async (data, callback) => {
    try {
      if (!socket.pairId) {
        callback?.({ error: 'Not paired' });
        return;
      }

      const message = await messageService.sendMessage({
        pairId: socket.pairId,
        senderId: socket.userId,
        content: data.content,
        type: data.type,
        mediaId: data.mediaId,
        replyToId: data.replyToId,
        metadata: data.metadata,
      });

      io.to(`pair:${socket.pairId}`).emit('message:new', message);
      callback?.({ success: true, message });
    } catch (err) {
      logger.error('message:send error', { error: err });
      callback?.({ error: 'Failed to send message' });
    }
  });

  socket.on('message:edit', async (data, callback) => {
    try {
      const message = await messageService.editMessage(data.messageId, socket.userId, data.content);
      io.to(`pair:${socket.pairId!}`).emit('message:edited', message);
      callback?.({ success: true });
    } catch (err) {
      callback?.({ error: 'Failed to edit message' });
    }
  });

  socket.on('message:delete', async (data, callback) => {
    try {
      await messageService.deleteMessage(data.messageId, socket.userId);
      io.to(`pair:${socket.pairId!}`).emit('message:deleted', { messageId: data.messageId });
      callback?.({ success: true });
    } catch (err) {
      callback?.({ error: 'Failed to delete message' });
    }
  });

  socket.on('message:react', async (data, callback) => {
    try {
      const result = await messageService.reactToMessage(data.messageId, socket.userId, data.emoji);
      io.to(`pair:${socket.pairId!}`).emit('message:reaction', {
        messageId: data.messageId,
        userId: socket.userId,
        emoji: data.emoji,
        ...result,
      });
      callback?.({ success: true });
    } catch (err) {
      callback?.({ error: 'Failed to react' });
    }
  });

  socket.on('message:read', async (data) => {
    if (!socket.pairId) return;
    await messageService.markAsRead(socket.pairId, socket.userId);
    socket.to(`pair:${socket.pairId}`).emit('message:read', {
      userId: socket.userId,
      readAt: new Date(),
    });
  });
}
