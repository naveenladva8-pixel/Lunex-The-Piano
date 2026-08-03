import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { notificationService } from './notification.service';

interface LetterDTO {
  subject: string;
  content: string;
  richContent?: object;
  scheduledFor?: Date;
  hasWaxSeal?: boolean;
  sealColor?: string;
}

export class LetterService {
  async createLetter(pairId: string, senderId: string, dto: LetterDTO) {
    const status = dto.scheduledFor ? 'SCHEDULED' : 'SENT';
    const deliveredAt = dto.scheduledFor ? undefined : new Date();

    const letter = await prisma.letter.create({
      data: {
        pairId,
        senderId,
        subject: dto.subject,
        content: dto.content,
        richContent: dto.richContent as any,
        status: status as any,
        scheduledFor: dto.scheduledFor,
        deliveredAt,
        hasWaxSeal: dto.hasWaxSeal ?? true,
        sealColor: dto.sealColor,
      },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });

    if (status === 'SENT') {
      const pair = await prisma.pair.findUnique({
        where: { id: pairId },
        select: { requesterId: true, ownerId: true },
      });
      const recipientId =
        pair?.requesterId === senderId ? pair.ownerId : pair?.requesterId;

      if (recipientId) {
        await notificationService.sendNotification({
          userId: recipientId,
          type: 'NEW_LETTER',
          title: 'A letter arrived',
          body: `${letter.sender.displayName} sent you a letter: "${dto.subject}"`,
          data: { letterId: letter.id },
        });
      }
    }

    return letter;
  }

  async getLetters(pairId: string, userId: string) {
    return prisma.letter.findMany({
      where: { pairId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async getLetter(letterId: string, userId: string) {
    const letter = await prisma.letter.findUnique({
      where: { id: letterId },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        pair: { select: { requesterId: true, ownerId: true } },
      },
    });

    if (!letter) throw new AppError('Letter not found', 404);

    const inPair =
      letter.pair.requesterId === userId || letter.pair.ownerId === userId;
    if (!inPair) throw new AppError('Not authorized', 403);

    if (letter.senderId !== userId && !letter.readAt) {
      await prisma.letter.update({
        where: { id: letterId },
        data: { readAt: new Date(), status: 'READ' },
      });
    }

    return letter;
  }

  async deleteLetter(letterId: string, userId: string) {
    const letter = await prisma.letter.findFirst({
      where: { id: letterId, senderId: userId },
    });
    if (!letter) throw new AppError('Letter not found', 404);

    await prisma.letter.update({
      where: { id: letterId },
      data: { isDeleted: true },
    });
  }

  async deliverScheduledLetters() {
    const due = await prisma.letter.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledFor: { lte: new Date() },
      },
      include: { sender: { select: { displayName: true } }, pair: true },
    });

    for (const letter of due) {
      await prisma.letter.update({
        where: { id: letter.id },
        data: { status: 'DELIVERED', deliveredAt: new Date() },
      });

      const recipientId =
        letter.pair.requesterId === letter.senderId
          ? letter.pair.ownerId
          : letter.pair.requesterId;

      await notificationService.sendNotification({
        userId: recipientId,
        type: 'NEW_LETTER',
        title: 'A letter arrived',
        body: `${letter.sender.displayName} sent you a letter: "${letter.subject}"`,
        data: { letterId: letter.id },
      });
    }
  }
}

export const letterService = new LetterService();
