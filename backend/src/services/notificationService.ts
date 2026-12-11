import { prisma } from '../prisma.js';
import { NotificationType, UserRole } from '../types/index.js';

function buildVisibilityWhere(userId: string | undefined, role: string) {
  if (role === UserRole.ADMIN) {
    return {
      OR: [
        { role: 'ADMIN', userId: null },
        { role: 'ALL', userId: null },
        ...(userId ? [{ userId }] : []),
      ],
    };
  }

  // TENANT strictly sees only their own userId notifications or explicit global broadcasts (userId: null, role: ALL)
  return {
    OR: [
      ...(userId ? [{ userId }] : []),
      { role: 'ALL', userId: null },
    ],
  };
}

export class NotificationService {
  public static async createNotification(data: {
    userId?: string | null;
    role?: 'ADMIN' | 'TENANT' | 'ALL';
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  }) {
    return prisma.notification.create({
      data: {
        userId: data.userId || null,
        role: data.role || 'ADMIN',
        type: data.type,
        title: data.title,
        message: data.message,
        link: data.link,
      },
    });
  }

  public static async getNotifications(filter: {
    userId?: string;
    role: string;
    unreadOnly?: boolean;
    limit?: number;
  }) {
    const visibility = buildVisibilityWhere(filter.userId, filter.role);
    const where: any = filter.unreadOnly
      ? { AND: [visibility, { isRead: false }] }
      : visibility;

    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: filter.limit || 20,
      }),
      prisma.notification.count({
        where: {
          AND: [visibility, { isRead: false }],
        },
      }),
    ]);

    return { items, unreadCount };
  }

  public static async markAsRead(id: string, userId: string, role: string) {
    const existing = await prisma.notification.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('Notifikasi tidak ditemukan');
    }

    const isOwner = existing.userId === userId;
    const isAdminBroadcast =
      role === UserRole.ADMIN && existing.userId === null && existing.role === 'ADMIN';
    const isGlobalBroadcast = existing.userId === null && existing.role === 'ALL';

    if (!isOwner && !isAdminBroadcast && !isGlobalBroadcast) {
      const err: any = new Error('Akses ditolak: Anda tidak memiliki izin mengubah notifikasi ini');
      err.status = 403;
      throw err;
    }

    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  public static async markAllAsRead(userId: string, role: string) {
    const visibility = buildVisibilityWhere(userId, role);

    return prisma.notification.updateMany({
      where: {
        AND: [visibility, { isRead: false }],
      },
      data: { isRead: true },
    });
  }
}
