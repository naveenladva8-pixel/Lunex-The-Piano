import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface WishlistDTO {
  title: string;
  description?: string;
  url?: string;
  price?: number;
  currency?: string;
  imageUrl?: string;
  priority?: string;
  isHidden?: boolean;
}

export class WishlistService {
  async getItems(pairId: string, userId: string) {
    return prisma.wishlistItem.findMany({
      where: {
        pairId,
        OR: [{ isHidden: false }, { addedById: userId }],
      },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      include: {
        addedBy: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async createItem(pairId: string, addedById: string, dto: WishlistDTO) {
    return prisma.wishlistItem.create({
      data: {
        pairId,
        addedById,
        title: dto.title,
        description: dto.description,
        url: dto.url,
        price: dto.price,
        currency: dto.currency ?? 'USD',
        imageUrl: dto.imageUrl,
        priority: (dto.priority as any) ?? 'MEDIUM',
        isHidden: dto.isHidden ?? false,
      },
      include: {
        addedBy: { select: { id: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  async updateItem(itemId: string, userId: string, updates: Partial<WishlistDTO>) {
    const item = await prisma.wishlistItem.findFirst({
      where: { id: itemId, addedById: userId },
    });
    if (!item) throw new AppError('Item not found', 404);

    return prisma.wishlistItem.update({
      where: { id: itemId },
      data: updates as any,
    });
  }

  async markPurchased(itemId: string, userId: string) {
    const item = await prisma.wishlistItem.findUnique({ where: { id: itemId } });
    if (!item) throw new AppError('Item not found', 404);

    return prisma.wishlistItem.update({
      where: { id: itemId },
      data: {
        isPurchased: !item.isPurchased,
        purchasedById: item.isPurchased ? null : userId,
        purchasedAt: item.isPurchased ? null : new Date(),
      },
    });
  }

  async deleteItem(itemId: string, userId: string) {
    const item = await prisma.wishlistItem.findFirst({
      where: { id: itemId, addedById: userId },
    });
    if (!item) throw new AppError('Item not found', 404);

    await prisma.wishlistItem.delete({ where: { id: itemId } });
  }
}

export const wishlistService = new WishlistService();
