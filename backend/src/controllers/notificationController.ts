import { Response } from 'express';
import { NotificationService } from '../services/notificationService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class NotificationController {
  public static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const { unreadOnly, limit } = req.query;

      const data = await NotificationService.getNotifications({
        userId: req.user.id,
        role: req.user.role,
        unreadOnly: unreadOnly === 'true',
        limit: limit ? parseInt(limit as string, 10) : 20,
      });

      return successResponse(res, data, 'Notifikasi berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async markAsRead(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const { id } = req.params;
      const updated = await NotificationService.markAsRead(id, req.user.id, req.user.role);
      return successResponse(res, updated, 'Notifikasi ditandai telah dibaca');
    } catch (err: any) {
      return errorResponse(res, err.message, err.status || 400);
    }
  }

  public static async markAllAsRead(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      await NotificationService.markAllAsRead(req.user.id, req.user.role);
      return successResponse(res, null, 'Semua notifikasi ditandai telah dibaca');
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
