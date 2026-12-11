import { Request, Response } from 'express';
import { TenantService } from '../services/tenantService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class TenantController {
  public static async getAll(req: Request, res: Response) {
    try {
      const { search, status, roomId, page, limit } = req.query;
      const data = await TenantService.getAllTenants({
        search: search as string,
        status: status as string,
        roomId: roomId as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });
      return successResponse(res, data, 'Data penghuni berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;

      // Access control: Tenant can only view their own record
      if (req.user?.role === UserRole.TENANT && req.user.tenantId !== id) {
        return errorResponse(res, 'Akses ditolak: Anda tidak memiliki akses ke data ini', 403);
      }

      const tenant = await TenantService.getTenantById(id);
      return successResponse(res, tenant, 'Detail penghuni berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 404);
    }
  }

  public static async create(req: Request, res: Response) {
    try {
      const {
        name,
        email,
        phone,
        passwordPlain,
        emergencyContact,
        idCardNumber,
        roomId,
        leaseStartDate,
        leaseEndDate,
      } = req.body;

      if (!name || !email || !phone) {
        return errorResponse(res, 'Nama, email, dan nomor telepon wajib diisi', 400);
      }

      const tenant = await TenantService.createTenant({
        name,
        email,
        phone,
        passwordPlain,
        emergencyContact,
        idCardNumber,
        roomId,
        leaseStartDate,
        leaseEndDate,
      });

      return successResponse(res, tenant, 'Penghuni baru berhasil didaftarkan', 201);
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }

  public static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const {
        name,
        phone,
        emergencyContact,
        idCardNumber,
        status,
        roomId,
        leaseStartDate,
        leaseEndDate,
      } = req.body;

      const updated = await TenantService.updateTenant(id, {
        name,
        phone,
        emergencyContact,
        idCardNumber,
        status,
        roomId,
        leaseStartDate,
        leaseEndDate,
      });

      return successResponse(res, updated, 'Data penghuni berhasil diperbarui');
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
