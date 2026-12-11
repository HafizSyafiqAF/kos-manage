import { Response } from 'express';
import { InvoiceService } from '../services/invoiceService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class InvoiceController {
  public static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { search, status, period, page, limit } = req.query;

      let tenantId: string | undefined;
      if (req.user?.role === UserRole.TENANT) {
        if (!req.user.tenantId) {
          return errorResponse(res, 'Akun Anda belum terhubung dengan data penghuni', 400);
        }
        tenantId = req.user.tenantId;
      } else if (req.query.tenantId) {
        tenantId = req.query.tenantId as string;
      }

      const data = await InvoiceService.getAllInvoices({
        search: search as string,
        status: status as string,
        period: period as string,
        tenantId,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, data, 'Data tagihan berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const invoice = await InvoiceService.getInvoiceById(id);

      if (req.user?.role === UserRole.TENANT && req.user.tenantId !== invoice.tenantId) {
        return errorResponse(res, 'Akses ditolak: Anda tidak memiliki akses ke tagihan ini', 403);
      }

      return successResponse(res, invoice, 'Detail tagihan berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 404);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const { tenantId, period, amount, dueDate, description } = req.body;

      if (!tenantId || !period || amount === undefined || amount === '' || !dueDate) {
        return errorResponse(
          res,
          'Penghuni, periode sewa, nominal tagihan, dan tanggal jatuh tempo wajib diisi',
          400
        );
      }

      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return errorResponse(res, 'Nominal tagihan harus berupa angka lebih dari 0', 400);
      }

      const invoice = await InvoiceService.createInvoice({
        tenantId,
        period: String(period).trim(),
        amount: parsedAmount,
        dueDate,
        description,
      });

      return successResponse(res, invoice, 'Tagihan baru berhasil dibuat', 201);
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }

  public static async update(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { amount, dueDate, description } = req.body;

      let parsedAmount: number | undefined;
      if (amount !== undefined && amount !== '') {
        parsedAmount = Number(amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
          return errorResponse(res, 'Nominal tagihan harus berupa angka lebih dari 0', 400);
        }
      }

      const updated = await InvoiceService.updateInvoice(id, {
        amount: parsedAmount,
        dueDate,
        description,
      });

      return successResponse(res, updated, 'Tagihan berhasil diperbarui');
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
