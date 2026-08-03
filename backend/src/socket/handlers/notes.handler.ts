import { Server, Socket } from 'socket.io';
import { sharedNoteService } from '../../services/sharedNote.service';

export function registerNotesHandlers(io: Server, socket: Socket) {
  socket.on('notes:update', async (data, callback) => {
    try {
      if (!socket.pairId) { callback?.({ error: 'Not paired' }); return; }

      const note = await sharedNoteService.updateNote(
        socket.pairId,
        socket.userId,
        data.delta,
        data.version
      );

      socket.to(`pair:${socket.pairId}`).emit('notes:updated', {
        delta: data.delta,
        version: note.version,
        editorId: socket.userId,
      });

      callback?.({ success: true, version: note.version });
    } catch (err) {
      callback?.({ error: 'Failed to update note' });
    }
  });

  socket.on('fridge:update', (data) => {
    if (!socket.pairId) return;
    socket.to(`pair:${socket.pairId}`).emit('fridge:updated', data);
  });
}
