import { Server, Socket } from 'socket.io';
import { callService } from '../../services/call.service';
import { logger } from '../../utils/logger';

export function registerCallHandlers(io: Server, socket: Socket) {
  socket.on('call:initiate', async (data, callback) => {
    try {
      if (!socket.pairId) { callback?.({ error: 'Not paired' }); return; }

      const call = await callService.initiateCall(socket.pairId, socket.userId, data.type);

      socket.to(`pair:${socket.pairId}`).emit('call:incoming', {
        callId: call.id,
        initiator: call.initiator,
        type: data.type,
      });

      callback?.({ success: true, callId: call.id });
    } catch (err) {
      logger.error('call:initiate error', { error: err });
      callback?.({ error: 'Failed to initiate call' });
    }
  });

  socket.on('call:accept', async (data) => {
    await callService.updateCallStatus(data.callId, socket.userId, 'ONGOING');
    io.to(`pair:${socket.pairId!}`).emit('call:accepted', { callId: data.callId });
  });

  socket.on('call:decline', async (data) => {
    await callService.updateCallStatus(data.callId, socket.userId, 'DECLINED');
    io.to(`pair:${socket.pairId!}`).emit('call:declined', { callId: data.callId });
  });

  socket.on('call:end', async (data) => {
    await callService.updateCallStatus(data.callId, socket.userId, 'ENDED');
    io.to(`pair:${socket.pairId!}`).emit('call:ended', { callId: data.callId });
  });

  // WebRTC signaling
  socket.on('webrtc:offer', (data) => {
    socket.to(`pair:${socket.pairId!}`).emit('webrtc:offer', {
      offer: data.offer,
      callId: data.callId,
    });
  });

  socket.on('webrtc:answer', (data) => {
    socket.to(`pair:${socket.pairId!}`).emit('webrtc:answer', {
      answer: data.answer,
      callId: data.callId,
    });
  });

  socket.on('webrtc:ice-candidate', (data) => {
    socket.to(`pair:${socket.pairId!}`).emit('webrtc:ice-candidate', {
      candidate: data.candidate,
      callId: data.callId,
    });
  });
}
