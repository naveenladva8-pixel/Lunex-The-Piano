import { prisma } from '../config/database';
import { generatePairCode } from '../utils/pairCode';
import { AppError } from '../middleware/errorHandler';
import { notificationService } from './notification.service';

export class PairService {
  async getMyPairCode(userId: string) {
    let pairCode = await prisma.pairCode.findUnique({ where: { userId } });

    if (!pairCode) {
      pairCode = await prisma.pairCode.create({
        data: { userId, code: generatePairCode() },
      });
    }

    const existingPair = await this.getActivePair(userId);
    if (existingPair) {
      return { code: null, isPaired: true, pair: existingPair };
    }

    return { code: pairCode.code, isPaired: false };
  }

  async regeneratePairCode(userId: string) {
    const existingPair = await this.getActivePair(userId);
    if (existingPair) throw new AppError('Cannot regenerate code while paired', 409);

    const code = generatePairCode();
    await prisma.pairCode.upsert({
      where: { userId },
      update: { code },
      create: { userId, code },
    });

    return { code };
  }

  async sendPairRequest(requesterId: string, pairCode: string) {
    const requester = await prisma.user.findUnique({ where: { id: requesterId } });
    if (!requester) throw new AppError('User not found', 404);

    const existingPair = await this.getActivePair(requesterId);
    if (existingPair) throw new AppError('You are already paired', 409);

    const targetCode = await prisma.pairCode.findUnique({
      where: { code: pairCode },
    });

    if (!targetCode) throw new AppError('Invalid pair code', 404);
    if (targetCode.isUsed) throw new AppError('This pair code has already been used', 410);
    if (targetCode.userId === requesterId) throw new AppError('You cannot pair with yourself', 400);

    const targetPair = await this.getActivePair(targetCode.userId);
    if (targetPair) throw new AppError('This user is already paired', 409);

    const pendingRequest = await prisma.pair.findFirst({
      where: {
        requesterId,
        status: 'PENDING',
      },
    });
    if (pendingRequest) throw new AppError('You already have a pending pair request', 409);

    const pair = await prisma.pair.create({
      data: {
        requesterId,
        ownerId: targetCode.userId,
        pairCode,
        status: 'PENDING',
      },
      include: {
        requester: { select: { id: true, displayName: true, avatarUrl: true } },
        owner: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });

    await notificationService.sendNotification({
      userId: targetCode.userId,
      type: 'PAIR_REQUEST',
      title: 'Pair Request',
      body: `${requester.displayName} wants to pair with you`,
      data: { pairId: pair.id, requesterId },
    });

    return pair;
  }

  async respondToPairRequest(userId: string, pairId: string, accept: boolean) {
    const pair = await prisma.pair.findFirst({
      where: { id: pairId, ownerId: userId, status: 'PENDING' },
      include: {
        requester: { select: { id: true, displayName: true } },
        owner: { select: { id: true, displayName: true } },
      },
    });

    if (!pair) throw new AppError('Pair request not found', 404);

    if (!accept) {
      await prisma.pair.update({ where: { id: pairId }, data: { status: 'ENDED' } });
      return { message: 'Pair request declined' };
    }

    const [updatedPair] = await prisma.$transaction([
      prisma.pair.update({
        where: { id: pairId },
        data: { status: 'ACTIVE', acceptedAt: new Date(), togetherSince: new Date() },
      }),
      prisma.pairCode.update({
        where: { userId },
        data: { isUsed: true },
      }),
      prisma.pairCode.updateMany({
        where: { userId: pair.requesterId },
        data: { isUsed: true },
      }),
    ]);

    await notificationService.sendNotification({
      userId: pair.requesterId,
      type: 'PAIR_ACCEPTED',
      title: 'Pair Request Accepted',
      body: `${pair.owner.displayName} accepted your pair request!`,
      data: { pairId },
    });

    return { message: 'Paired successfully', pair: updatedPair };
  }

  async getActivePair(userId: string) {
    return prisma.pair.findFirst({
      where: {
        OR: [{ requesterId: userId }, { ownerId: userId }],
        status: 'ACTIVE',
      },
      include: {
        requester: { select: { id: true, displayName: true, avatarUrl: true, isOnline: true, lastSeen: true } },
        owner: { select: { id: true, displayName: true, avatarUrl: true, isOnline: true, lastSeen: true } },
      },
    });
  }

  async getPendingRequests(userId: string) {
    return prisma.pair.findMany({
      where: { ownerId: userId, status: 'PENDING' },
      include: {
        requester: { select: { id: true, displayName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRelationshipName(pairId: string, name: string) {
    return prisma.pair.update({
      where: { id: pairId },
      data: { relationshipName: name },
    });
  }

  async endRelationship(userId: string, confirmation: string) {
    if (confirmation !== 'END') throw new AppError('Invalid confirmation text', 400);

    const pair = await this.getActivePair(userId);
    if (!pair) throw new AppError('No active pair found', 404);

    await prisma.pair.update({
      where: { id: pair.id },
      data: { status: 'ENDED', endedAt: new Date() },
    });

    const partnerId = pair.requesterId === userId ? pair.ownerId : pair.requesterId;

    await prisma.$transaction([
      prisma.pairCode.upsert({
        where: { userId },
        update: { code: generatePairCode(), isUsed: false },
        create: { userId, code: generatePairCode() },
      }),
      prisma.pairCode.upsert({
        where: { userId: partnerId },
        update: { code: generatePairCode(), isUsed: false },
        create: { userId: partnerId, code: generatePairCode() },
      }),
    ]);

    return { message: 'Relationship ended' };
  }
}

export const pairService = new PairService();
