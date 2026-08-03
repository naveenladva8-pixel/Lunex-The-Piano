import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { supabase, STORAGE_BUCKET } from '../config/supabase';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

type MediaType = 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'VOICE_NOTE';

function detectMediaType(mimetype: string): MediaType {
  if (mimetype.startsWith('image/')) return 'IMAGE';
  if (mimetype.startsWith('video/')) return 'VIDEO';
  if (mimetype.startsWith('audio/')) return 'AUDIO';
  return 'DOCUMENT';
}

function getStoragePath(pairId: string, type: MediaType, filename: string): string {
  return `pairs/${pairId}/${type.toLowerCase()}/${filename}`;
}

export class MediaService {
  async uploadMedia(
    pairId: string,
    uploadedById: string,
    file: Express.Multer.File,
    overrideType?: MediaType
  ) {
    const type = overrideType ?? detectMediaType(file.mimetype);
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    const storagePath = getStoragePath(pairId, type, filename);

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      logger.error('Storage upload failed', { error, pairId });
      throw new AppError('File upload failed', 500);
    }

    const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

    const media = await prisma.media.create({
      data: {
        pairId,
        uploadedById,
        filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: urlData.publicUrl,
        type,
      },
    });

    return media;
  }

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<string> {
    const ext = path.extname(file.originalname);
    const filename = `avatars/${userId}/${uuidv4()}${ext}`;

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filename, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (error) throw new AppError('Avatar upload failed', 500);

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filename);

    await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: data.publicUrl },
    });

    return data.publicUrl;
  }

  async getMedia(pairId: string, userId: string, type?: MediaType, cursor?: string) {
    const pair = await prisma.pair.findFirst({
      where: { id: pairId, OR: [{ requesterId: userId }, { ownerId: userId }] },
    });
    if (!pair) throw new AppError('Not authorized', 403);

    return prisma.media.findMany({
      where: {
        pairId,
        ...(type ? { type } : {}),
        ...(cursor ? { id: { lt: cursor } } : {}),
      },
      take: 30,
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteMedia(mediaId: string, userId: string) {
    const media = await prisma.media.findFirst({
      where: { id: mediaId, uploadedById: userId },
    });
    if (!media) throw new AppError('Media not found', 404);

    const storagePath = getStoragePath(media.pairId, media.type as MediaType, media.filename);
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    await prisma.media.delete({ where: { id: mediaId } });
  }

  async toggleFavorite(mediaId: string, userId: string) {
    const media = await prisma.media.findFirst({
      where: { id: mediaId, uploadedById: userId },
    });
    if (!media) throw new AppError('Media not found', 404);

    return prisma.media.update({
      where: { id: mediaId },
      data: { isFavorite: !media.isFavorite },
    });
  }
}

export const mediaService = new MediaService();
