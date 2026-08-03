import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface CalendarEventDTO {
  title: string;
  description?: string;
  type: string;
  startDate: Date;
  endDate?: Date;
  isAllDay?: boolean;
  color?: string;
  location?: string;
  reminder?: Date;
}

export class CalendarService {
  async getEvents(pairId: string, userId: string, year?: number, month?: number) {
    const where: any = { pairId };
    if (year && month) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      where.startDate = { gte: start, lte: end };
    }

    return prisma.calendarEvent.findMany({
      where,
      orderBy: { startDate: 'asc' },
      include: {
        creator: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async createEvent(pairId: string, createdById: string, dto: CalendarEventDTO) {
    return prisma.calendarEvent.create({
      data: {
        pairId,
        createdById,
        title: dto.title,
        description: dto.description,
        type: dto.type as any,
        startDate: dto.startDate,
        endDate: dto.endDate,
        isAllDay: dto.isAllDay ?? false,
        color: dto.color ?? '#9B59B6',
        location: dto.location,
        reminder: dto.reminder,
      },
      include: {
        creator: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async updateEvent(eventId: string, userId: string, updates: Partial<CalendarEventDTO>) {
    const event = await prisma.calendarEvent.findFirst({
      where: { id: eventId, createdById: userId },
    });
    if (!event) throw new AppError('Event not found', 404);

    return prisma.calendarEvent.update({
      where: { id: eventId },
      data: updates as any,
      include: {
        creator: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async deleteEvent(eventId: string, userId: string) {
    const event = await prisma.calendarEvent.findFirst({
      where: { id: eventId, createdById: userId },
    });
    if (!event) throw new AppError('Event not found or not authorized', 404);

    await prisma.calendarEvent.delete({ where: { id: eventId } });
  }

  async getUpcomingEvents(pairId: string, days = 7) {
    const end = new Date();
    end.setDate(end.getDate() + days);

    return prisma.calendarEvent.findMany({
      where: {
        pairId,
        startDate: { gte: new Date(), lte: end },
      },
      orderBy: { startDate: 'asc' },
      include: {
        creator: { select: { id: true, displayName: true } },
      },
    });
  }
}

export const calendarService = new CalendarService();
