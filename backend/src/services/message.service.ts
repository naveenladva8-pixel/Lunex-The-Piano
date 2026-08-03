import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface SendMessageDTO {
  pairId: string;
  senderId: string;
  content?: string;
  type?: string;
  mediaId?: string;
  replyToId?: string;
  metadata?: Record<string, unknown>;
}

export class MessageService {
  async sendMessage(dto: SendMessageDTO) {
    const pair = await prisma.pair.findFirst({
      where: {
        id: dto.pairId,
        status: 'ACTIVE',
        OR: [{ requesterId: dto.senderId }, { ownerId: dto.senderId }],
      },
    });

    if (!pair) throw new AppError('Pair not found or you are not in this pair', 403);

    const message = await prisma.message.create({
      data: {
        pairId: dto.pairId,
        senderId: dto.senderId,
        content: dto.content,
        type: (dto.type as any) ?? 'TEXT',
        mediaId: dto.mediaId,
        replyToId: dto.replyToId,
        metadata: dto.metadata,
      },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        media: true,
        replyTo: {
          include: {
            sender: { select: { id: true, displayName: true } },
            media: true,
          },
        },
        reactions: true,
      },
    });

    return message;
  }

  async getMessages(pairId: string, userId: string, cursor?: string, limit = 50) {
    const pair = await prisma.pair.findFirst({
      where: {
        id: pairId,
        status: 'ACTIVE',
        OR: [{ requesterId: userId }, { ownerId: userId }],
      },
    });

    if (!pair) throw new AppError('Not authorized', 403);

    const messages = await prisma.message.findMany({
      where: {
        pairId,
        isDeleted: false,
        ...(cursor ? { id: { lt: cursor } } : {}),
      },
      take: limit + 1,
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        media: true,
        replyTo: {
          include: {
            sender: { select: { id: true, displayName: true } },
            media: true,
          },
        },
        reactions: true,
      },
    });

    const hasMore = messages.length > limit;
    const items = hasMore ? messages.slice(0, limit) : messages;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { messages: items.reverse(), nextCursor, hasMore };
  }

  async editMessage(messageId: string, userId: string, content: string) {
    const message = await prisma.message.findFirst({
      where: { id: messageId, senderId: userId, isDeleted: false },
    });

    if (!message) throw new AppError('Message not found', 404);
    if (message.type !== 'TEXT') throw new AppError('Only text messages can be edited', 400);

    return prisma.message.update({
      where: { id: messageId },
      data: { content, isEdited: true, editedAt: new Date() },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        reactions: true,
      },
    });
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await prisma.message.findFirst({
      where: { id: messageId, senderId: userId },
    });

    if (!message) throw new AppError('Message not found', 404);

    return prisma.message.update({
      where: { id: messageId },
      data: { isDeleted: true, deletedAt: new Date(), content: null },
    });
  }

  async pinMessage(messageId: string, userId: string, pairId: string) {
    const message = await prisma.message.findFirst({
      where: { id: messageId, pairId, isDeleted: false },
    });
    if (!message) throw new AppError('Message not found', 404);

    return prisma.message.update({
      where: { id: messageId },
      data: { isPinned: !message.isPinned, pinnedAt: message.isPinned ? null : new Date() },
    });
  }

  async getPinnedMessages(pairId: string, userId: string) {
    const pair = await prisma.pair.findFirst({
      where: {
        id: pairId,
        OR: [{ requesterId: userId }, { ownerId: userId }],
      },
    });
    if (!pair) throw new AppError('Not authorized', 403);

    return prisma.message.findMany({
      where: { pairId, isPinned: true, isDeleted: false },
      orderBy: { pinnedAt: 'desc' },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        media: true,
      },
    });
  }

  async markAsRead(pairId: string, userId: string) {
    const pair = await prisma.pair.findFirst({
      where: {
        id: pairId,
        OR: [{ requesterId: userId }, { ownerId: userId }],
      },
    });
    if (!pair) throw new AppError('Not authorized', 403);

    await prisma.message.updateMany({
      where: {
        pairId,
        senderId: { not: userId },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  async reactToMessage(messageId: string, userId: string, emoji: string) {
    const existing = await prisma.reaction.findUnique({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
    });

    if (existing) {
      await prisma.reaction.delete({ where: { id: existing.id } });
      return { removed: true };
    }

    const reaction = await prisma.reaction.create({
      data: { messageId, userId, emoji },
    });
    return { added: true, reaction };
  }

  async searchMessages(pairId: string, userId: string, query: string) {
    const pair = await prisma.pair.findFirst({
      where: {
        id: pairId,
        OR: [{ requesterId: userId }, { ownerId: userId }],
      },
    });
    if (!pair) throw new AppError('Not authorized', 403);

    return prisma.message.findMany({
      where: {
        pairId,
        isDeleted: false,
        content: { contains: query, mode: 'insensitive' },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }
}

export const messageService = new MessageService();
