import fs from 'fs';
import { Response } from 'express';
import { DamageService } from '../services/damageService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { DamageStatus, UserRole } from '../types/index.js';
import { errorResponse, successResponse } from '../utils/response.js';

const VALID_DAMAGE_STATUSES = new Set<string>(Object.values(DamageStatus));

function cleanupFile(file?: Express.Multer.File) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export class DamageController {
  public static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const { category, title, description } = req.body;

      if (!category || !title || !description) {
        cleanupFile(req.file);
        return errorResponse(res, 'Kategori, judul laporan, dan deskripsi wajib diisi', 400);
      }

      if (!req.user || !req.user.tenantId) {
        cleanupFile(req.file);
        return errorResponse(
          res,
          'Hanya penghuni aktif yang dapat mengirim laporan kerusakan',
          403
        );
      }

      const report = await DamageService.createReport({
        tenantId: req.user.tenantId,
        category,
        title,
        description,
        file: req.file,
      });

      return successResponse(res, report, 'Laporan kerusakan fasilitas berhasil dikirim', 201);
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }

  public static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, category, search } = req.query;

      let tenantId: string | undefined;
      if (req.user?.role === UserRole.TENANT) {
        tenantId = req.user.tenantId || undefined;
      }

      const reports = await DamageService.getAllReports({
        status: status as string,
        category: category as string,
        tenantId,
        search: search as string,
      });

      return successResponse(res, reports, 'Data laporan kerusakan berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async updateStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, adminNotes } = req.body;

      if (!status || !VALID_DAMAGE_STATUSES.has(status)) {
        return errorResponse(
          res,
          'Status laporan tidak valid. Gunakan BARU, DIPROSES, SELESAI, atau DITOLAK.',
          400
        );
      }

      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const updated = await DamageService.updateReportStatus({
        reportId: id,
        adminId: req.user.id,
        newStatus: status as DamageStatus,
        adminNotes,
      });

      return successResponse(res, updated, 'Status laporan kerusakan berhasil diperbarui');
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
