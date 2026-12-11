import { Response } from 'express';
import { ReportService } from '../services/reportService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class ReportController {
  public static async getDashboardStats(_req: AuthenticatedRequest, res: Response) {
    try {
      const stats = await ReportService.getDashboardStats();
      return successResponse(res, stats, 'Statistik dashboard berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getRevenueReport(req: AuthenticatedRequest, res: Response) {
    try {
      const { startDate, endDate, search } = req.query;
      const report = await ReportService.getRevenueReport({
        startDate: startDate as string,
        endDate: endDate as string,
        search: search as string,
      });

      return successResponse(res, report, 'Laporan pendapatan berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async exportCsv(req: AuthenticatedRequest, res: Response) {
    try {
      const { startDate, endDate, search } = req.query;
      const csvContent = await ReportService.generateCsvReport({
        startDate: startDate as string,
        endDate: endDate as string,
        search: search as string,
      });

      const fileName = `laporan-pendapatan-${new Date().toISOString().slice(0, 10)}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.status(200).send(csvContent);
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }
}
