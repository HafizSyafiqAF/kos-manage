import { Request, Response } from 'express';
import { AuthService } from '../services/authService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';

export class AuthController {
  public static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return errorResponse(res, 'Email dan password wajib diisi', 400);
      }

      const result = await AuthService.login(email, password);
      return successResponse(res, result, 'Login berhasil');
    } catch (err: any) {
      return errorResponse(res, err.message, err.status || 401);
    }
  }

  public static async register(req: Request, res: Response) {
    try {
      const result = await AuthService.register(req.body);
      return successResponse(res, result, 'Pendaftaran akun penghuni berhasil', 201);
    } catch (err: any) {
      return errorResponse(res, err.message || 'Pendaftaran gagal', err.status || 400);
    }
  }

  public static async getMe(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const profile = await AuthService.getProfile(req.user.id);
      return successResponse(res, profile, 'Profil berhasil diambil');
    } catch (err: any) {
      return errorResponse(res, err.message, err.status || 500);
    }
  }

  public static async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      const profile = await AuthService.updateProfile(req.user.id, req.body);
      return successResponse(res, profile, 'Profil berhasil diperbarui');
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal memperbarui profil', err.status || 400);
    }
  }

  public static async changePassword(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return errorResponse(res, 'Tidak terotentikasi', 401);
      }

      await AuthService.changePassword(req.user.id, req.body);
      return successResponse(res, { updated: true }, 'Kata sandi berhasil diperbarui');
    } catch (err: any) {
      return errorResponse(res, err.message || 'Gagal mengganti kata sandi', err.status || 400);
    }
  }
}
