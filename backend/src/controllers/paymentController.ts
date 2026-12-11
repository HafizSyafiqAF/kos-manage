import fs from 'fs';
import { Response } from 'express';
import { prisma } from '../prisma.js';
import { PaymentService } from '../services/paymentService.js';
import { WhatsAppService } from '../services/whatsappService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';

function cleanupFile(file?: Express.Multer.File) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      // Ignore cleanup errors
    }
  }
}

function sanitizeDownloadFilename(name: string): string {
  const cleaned = name.replace(/[\r\n"\\\/]/g, '_').trim();
  return cleaned || 'bukti-pembayaran';
}

export class PaymentController {
  public static async uploadProof(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.file) {
        return errorResponse(res, 'File bukti pembayaran (JPG, PNG, atau PDF) wajib diunggah', 400);
      }

      const invoiceId = req.body.invoiceId || req.params.id;
      if (!invoiceId) {
        cleanupFile(req.file);
        return errorResponse(res, 'ID Tagihan wajib disertakan', 400);
      }

      if (!req.user || !req.user.tenantId) {
        cleanupFile(req.file);
        return errorResponse(res, 'Hanya penghuni aktif yang dapat mengunggah bukti pembayaran', 403);
      }

      const payment = await PaymentService.uploadPaymentProof({
        invoiceId,
        tenantId: req.user.tenantId,
        file: req.file,
        userId: req.user.id,
      });

      return successResponse(
        res,
        payment,
        'Bukti pembayaran berhasil diunggah dan sedang menunggu verifikasi admin',
        201
      );
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }

  public static async getPending(req: AuthenticatedRequest, res: Response) {
    try {
      const { search, page, limit } = req.query;
      const data = await PaymentService.getPendingVerifications({
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, data, 'Daftar verifikasi pembayaran berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, search, page, limit } = req.query;
      const data = await PaymentService.getAllPayments({
        status: status as string,
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, data, 'Riwayat pembayaran berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async verify(req: AuthenticatedRequest, res: Response) {
    try {
      let paymentId = req.params.paymentId || req.params.id;
      const { action = 'APPROVE', rejectionReason, note } = req.body;

      const paymentRecord = await prisma.payment.findFirst({
        where: {
          OR: [
            { id: paymentId },
            { invoiceId: paymentId, status: 'MENUNGGU_VERIFIKASI' },
          ],
        },
      });

      if (paymentRecord) {
        paymentId = paymentRecord.id;
      }

      if (!action || !['APPROVE', 'REJECT'].includes(action)) {
        return errorResponse(res, 'Aksi verifikasi harus berupa APPROVE atau REJECT', 400);
      }

      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const result = await PaymentService.verifyPayment({
        paymentId,
        adminId: req.user.id,
        action,
        rejectionReason,
        note,
      });

      const message =
        action === 'APPROVE'
          ? 'Pembayaran berhasil diverifikasi LUNAS'
          : 'Pembayaran berhasil ditolak';

      return successResponse(res, result, message);
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }

  public static async getReceiptFile(req: AuthenticatedRequest, res: Response) {
    try {
      const { paymentId } = req.params;

      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const fileInfo = await PaymentService.verifyReceiptAccess({
        paymentId,
        userRole: req.user.role,
        userId: req.user.id,
      });

      const safeFilename = sanitizeDownloadFilename(fileInfo.originalName);
      res.setHeader('Content-Type', fileInfo.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
      return res.sendFile(fileInfo.filePath);
    } catch (err: any) {
      const status = err.message.includes('tidak ditemukan') ? 404 : 403;
      return errorResponse(res, err.message, status);
    }
  }

  public static async retryWhatsApp(req: AuthenticatedRequest, res: Response) {
    try {
      const { logId } = req.params;
      const result = await WhatsAppService.retryNotification(logId);
      return successResponse(
        res,
        result,
        'Percobaan ulang pengiriman notifikasi berhasil diproses'
      );
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
