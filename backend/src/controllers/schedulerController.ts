import { Response } from 'express';
import { SchedulerService } from '../services/schedulerService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class SchedulerController {
  public static async runNow(_req: AuthenticatedRequest, res: Response) {
    try {
      const result = await SchedulerService.runDailyBillingAndReminders();
      return successResponse(
        res,
        result,
        `Scheduler berhasil dijalankan: ${result.invoicesGenerated} tagihan baru dibuat, ${result.remindersSent} pengingat WhatsApp diproses, ${result.overdueMarked} tagihan jatuh tempo diperbarui.`
      );
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const logs = await SchedulerService.getLogs(limit);
      return successResponse(res, logs, 'Riwayat eksekusi scheduler berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }
}
