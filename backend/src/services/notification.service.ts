import { prisma } from '../config/database';
import { logger } from '../utils/logger';

let firebaseAdmin: any = null;

async function getFirebaseAdmin() {
  if (firebaseAdmin) return firebaseAdmin;
  if (!process.env.FIREBASE_PROJECT_ID) return null;
  try {
    const admin = await import('firebase-admin');
    if (!admin.default.apps.length) {
      admin.default.initializeApp({
        credential: admin.default.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }
    firebaseAdmin = admin.default;
    return firebaseAdmin;
  } catch (err) {
    logger.warn('Firebase not configured', { error: err });
    return null;
  }
}

interface SendNotificationDTO {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export class NotificationService {
  async sendNotification(dto: SendNotificationDTO) {
    await prisma.notification.create({
      data: {
        userId: dto.userId,
        type: dto.type as any,
        title: dto.title,
        body: dto.body,
        data: dto.data ? JSON.stringify(dto.data) : null,
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: dto.userId },
      select: { fcmToken: true },
    });

    if (!user?.fcmToken) return;

    const admin = await getFirebaseAdmin();
    if (!admin) return;

    try {
      await admin.messaging().send({
        token: user.fcmToken,
        notification: { title: dto.title, body: dto.body },
        data: dto.data ?? {},
        android: { priority: 'high' },
        apns: { payload: { aps: { sound: 'default', badge: 1 } } },
      });
    } catch (err) {
      logger.error('FCM push failed', { error: err, userId: dto.userId });
    }
  }

  async getNotifications(userId: string, cursor?: string) {
    const notifications = await prisma.notification.findMany({
      where: {
        userId,
        ...(cursor ? { id: { lt: cursor } } : {}),
      },
      take: 30,
      orderBy: { createdAt: 'desc' },
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { notifications, unreadCount };
  }

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async updateFcmToken(userId: string, token: string) {
    await prisma.user.update({ where: { id: userId }, data: { fcmToken: token } });
  }
}

export const notificationService = new NotificationService();
