import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { BookingService } from '../services/bookingService.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class BookingController {
  public static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const booking = await BookingService.createBooking(req.body, req.user);
      return successResponse(
        res,
        booking,
        'Pengajuan sewa kamar berhasil dikirim dan menunggu persetujuan pengelola.',
        201
      );
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal mengirim pengajuan sewa', err.status || 400);
    }
  }

  public static async list(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, requestType, search, page, limit } = req.query;
      const result = await BookingService.getBookings(
        {
          status: status as string,
          requestType: requestType as string,
          search: search as string,
          page: page ? Number(page) : undefined,
          limit: limit ? Number(limit) : undefined,
        },
        req.user!
      );
      return successResponse(res, result, 'Daftar pengajuan sewa berhasil diambil');
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal mengambil daftar pengajuan', err.status || 500);
    }
  }

  public static async cancel(req: AuthenticatedRequest, res: Response) {
    try {
      const booking = await BookingService.cancelBooking(req.params.id, req.user!);
      return successResponse(res, booking, 'Pengajuan sewa berhasil dibatalkan');
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal membatalkan pengajuan', err.status || 400);
    }
  }

  public static async review(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await BookingService.reviewBooking(req.params.id, req.body, req.user!);
      const msg =
        req.body.action === 'APPROVE'
          ? 'Pengajuan sewa disetujui dan kamar berhasil dialokasikan.'
          : 'Pengajuan sewa berhasil ditolak.';
      return successResponse(res, result, msg);
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal memproses pengajuan sewa', err.status || 400);
    }
  }
}
