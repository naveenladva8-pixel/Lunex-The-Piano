import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface FridgeNoteDTO {
  type: string;
  title?: string;
  content: string;
  color?: string;
  positionX?: number;
  positionY?: number;
  rotation?: number;
  reminderAt?: Date;
  mediaUrl?: string;
  items?: object;
  priority?: number;
}

export class FridgeService {
  async getNotes(pairId: string, userId: string) {
    return prisma.fridgeNote.findMany({
      where: { pairId },
      orderBy: [{ isPinned: 'desc' }, { priority: 'desc' }, { createdAt: 'desc' }],
      include: {
        author: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async createNote(pairId: string, authorId: string, dto: FridgeNoteDTO) {
    return prisma.fridgeNote.create({
      data: {
        pairId,
        authorId,
        type: dto.type as any,
        title: dto.title,
        content: dto.content,
        color: dto.color ?? '#9B59B6',
        positionX: dto.positionX ?? 0,
        positionY: dto.positionY ?? 0,
        rotation: dto.rotation ?? 0,
        reminderAt: dto.reminderAt,
        mediaUrl: dto.mediaUrl,
        items: dto.items as any,
        priority: dto.priority ?? 0,
      },
      include: {
        author: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async updateNote(noteId: string, userId: string, updates: Partial<FridgeNoteDTO> & { isCompleted?: boolean; isPinned?: boolean }) {
    const note = await prisma.fridgeNote.findUnique({ where: { id: noteId } });
    if (!note) throw new AppError('Note not found', 404);

    return prisma.fridgeNote.update({
      where: { id: noteId },
      data: {
        ...(updates.title !== undefined && { title: updates.title }),
        ...(updates.content !== undefined && { content: updates.content }),
        ...(updates.color !== undefined && { color: updates.color }),
        ...(updates.positionX !== undefined && { positionX: updates.positionX }),
        ...(updates.positionY !== undefined && { positionY: updates.positionY }),
        ...(updates.rotation !== undefined && { rotation: updates.rotation }),
        ...(updates.isCompleted !== undefined && { isCompleted: updates.isCompleted }),
        ...(updates.isPinned !== undefined && { isPinned: updates.isPinned }),
        ...(updates.items !== undefined && { items: updates.items as any }),
      },
      include: {
        author: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async deleteNote(noteId: string) {
    await prisma.fridgeNote.delete({ where: { id: noteId } });
  }
}

export const fridgeService = new FridgeService();
