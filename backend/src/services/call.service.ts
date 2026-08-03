import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { notificationService } from './notification.service';

export class CallService {
  async initiateCall(pairId: string, initiatorId: string, type: 'VOICE' | 'VIDEO') {
    const pair = await prisma.pair.findFirst({
      where: {
        id: pairId,
        status: 'ACTIVE',
        OR: [{ requesterId: initiatorId }, { ownerId: initiatorId }],
      },
    });
    if (!pair) throw new AppError('Pair not found', 404);

    const receiverId = pair.requesterId === initiatorId ? pair.ownerId : pair.requesterId;

    const call = await prisma.call.create({
      data: {
        pairId,
        initiatorId,
        receiverId,
        type,
        status: 'RINGING',
      },
      include: {
        initiator: { select: { id: true, displayName: true, avatarUrl: true } },
        receiver: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });

    await notificationService.sendNotification({
      userId: receiverId,
      type: 'CALL_INCOMING',
      title: `${type === 'VIDEO' ? 'Video' : 'Voice'} Call`,
      body: `${call.initiator.displayName} is calling...`,
      data: { callId: call.id, type },
    });

    return call;
  }

  async updateCallStatus(
    callId: string,
    userId: string,
    status: 'ONGOING' | 'ENDED' | 'MISSED' | 'DECLINED'
  ) {
    const call = await prisma.call.findFirst({
      where: {
        id: callId,
        OR: [{ initiatorId: userId }, { receiverId: userId }],
      },
    });
    if (!call) throw new AppError('Call not found', 404);

    const updates: any = { status };
    if (status === 'ONGOING') updates.startedAt = new Date();
    if (status === 'ENDED' || status === 'MISSED' || status === 'DECLINED') {
      updates.endedAt = new Date();
      if (call.startedAt) {
        updates.duration = Math.round(
          (new Date().getTime() - call.startedAt.getTime()) / 1000
        );
      }
    }

    return prisma.call.update({ where: { id: callId }, data: updates });
  }

  async getCallHistory(pairId: string, userId: string) {
    return prisma.call.findMany({
      where: { pairId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        initiator: { select: { id: true, displayName: true, avatarUrl: true } },
        receiver: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }
}

export const callService = new CallService();
