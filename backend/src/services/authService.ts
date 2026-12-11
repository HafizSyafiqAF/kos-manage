import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';
import { config } from '../config/index.js';
import { BookingRequestStatus, TenantStatus, UserRole } from '../types/index.js';

function createHttpError(message: string, status = 400): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function formatTenantPayload(tenant: any) {
  if (!tenant) return null;
  return {
    id: tenant.id,
    name: tenant.name,
    status: tenant.status,
    phone: tenant.phone,
    emergencyContact: tenant.emergencyContact,
    idCardNumber: tenant.idCardNumber,
    roomId: tenant.roomId,
    roomNumber: tenant.room?.roomNumber || null,
    room: tenant.room || null,
    leaseStartDate: tenant.leaseStartDate,
    leaseEndDate: tenant.leaseEndDate,
  };
}

function formatUserPayload(user: any) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    tenant: formatTenantPayload(user.tenant),
  };
}

function signAuthToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as any }
  );
}

export class AuthService {
  public static async login(email: string, passwordPlain: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        tenant: {
          include: {
            room: true,
          },
        },
      },
    });

    if (!user) {
      throw createHttpError('Email atau kata sandi tidak valid', 401);
    }

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) {
      throw createHttpError('Email atau kata sandi tidak valid', 401);
    }

    return {
      token: signAuthToken(user),
      user: formatUserPayload(user),
    };
  }

  /**
   * Public self-registration strictly for TENANT accounts
   */
  public static async register(payload: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    emergencyContact?: string;
    idCardNumber?: string;
  }) {
    const name = (payload.name || '').trim();
    const email = (payload.email || '').trim().toLowerCase();
    const phone = (payload.phone || '').trim();
    const password = payload.password || '';
    const emergencyContact = (payload.emergencyContact || '').trim() || null;
    const rawIdCard = (payload.idCardNumber || '').trim();

    if (name.length < 2) {
      throw createHttpError('Nama lengkap wajib diisi minimal 2 karakter', 400);
    }

    if (!isValidEmail(email)) {
      throw createHttpError('Format alamat email tidak valid', 400);
    }

    if (phone.replace(/\D/g, '').length < 8) {
      throw createHttpError('Nomor telepon / WhatsApp wajib diisi minimal 8 digit', 400);
    }

    if (password.length < 6) {
      throw createHttpError('Kata sandi minimal 6 karakter', 400);
    }

    let idCardNumber: string | null = null;
    if (rawIdCard) {
      const cleanedNik = rawIdCard.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(cleanedNik)) {
        throw createHttpError('Nomor KTP (NIK) harus terdiri dari 16 digit angka', 400);
      }
      idCardNumber = cleanedNik;
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw createHttpError(`Email "${email}" sudah terdaftar. Silakan masuk ke portal.`, 409);
    }

    const pendingGuestBooking = await prisma.bookingRequest.findFirst({
      where: {
        applicantEmail: email,
        tenantId: null,
        status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
      },
      include: { room: { select: { roomNumber: true } } },
    });

    if (pendingGuestBooking) {
      throw createHttpError(
        `Email ini sedang memiliki pengajuan sewa (${pendingGuestBooking.bookingCode} - Kamar ${pendingGuestBooking.room.roomNumber}) yang menunggu persetujuan pengelola. Akun Anda akan otomatis aktif setelah disetujui.`,
        409
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          name,
          phone,
          passwordHash,
          role: UserRole.TENANT,
        },
      });

      await tx.tenant.create({
        data: {
          userId: user.id,
          roomId: null,
          name,
          email,
          phone,
          emergencyContact,
          idCardNumber,
          status: TenantStatus.NONAKTIF,
          leaseStartDate: new Date(),
        },
      });

      return tx.user.findUnique({
        where: { id: user.id },
        include: {
          tenant: {
            include: {
              room: true,
            },
          },
        },
      });
    });

    if (!createdUser) {
      throw createHttpError('Gagal membuat akun penghuni', 500);
    }

    return {
      token: signAuthToken(createdUser),
      user: formatUserPayload(createdUser),
    };
  }

  public static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: {
          include: {
            room: true,
          },
        },
      },
    });

    if (!user) {
      throw createHttpError('Pengguna tidak ditemukan', 404);
    }

    return formatUserPayload(user);
  }

  /**
   * Self-service profile update (name, phone, emergencyContact).
   * NIK (idCardNumber) is strictly locked and rejected if sent.
   */
  public static async updateProfile(
    userId: string,
    payload: {
      name?: string;
      phone?: string;
      emergencyContact?: string | null;
      idCardNumber?: unknown;
    }
  ) {
    if (payload.idCardNumber !== undefined) {
      throw createHttpError(
        'Nomor KTP (NIK) dikunci dan tidak dapat diubah melalui pengaturan profil. Hubungi pengelola jika ada kesalahan data.',
        400
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true },
    });

    if (!existing) {
      throw createHttpError('Pengguna tidak ditemukan', 404);
    }

    const nextName = payload.name !== undefined ? payload.name.trim() : existing.name;
    const nextPhone =
      payload.phone !== undefined ? payload.phone.trim() : existing.phone || '';

    if (nextName.length < 2) {
      throw createHttpError('Nama lengkap wajib diisi minimal 2 karakter', 400);
    }

    if (nextPhone.replace(/\D/g, '').length < 8) {
      throw createHttpError('Nomor telepon / WhatsApp wajib diisi minimal 8 digit', 400);
    }

    const nextEmergencyContact =
      payload.emergencyContact !== undefined
        ? (payload.emergencyContact || '').trim() || null
        : existing.tenant?.emergencyContact ?? null;

    const updatedUser = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          name: nextName,
          phone: nextPhone,
        },
      });

      if (existing.tenant) {
        await tx.tenant.update({
          where: { id: existing.tenant.id },
          data: {
            name: nextName,
            phone: nextPhone,
            emergencyContact: nextEmergencyContact,
            // idCardNumber, email, status, roomId are intentionally NEVER updated here
          },
        });
      }

      return tx.user.findUnique({
        where: { id: userId },
        include: {
          tenant: {
            include: {
              room: true,
            },
          },
        },
      });
    });

    if (!updatedUser) {
      throw createHttpError('Gagal memperbarui profil', 500);
    }

    return formatUserPayload(updatedUser);
  }

  /**
   * Self-service password change verifying current password first
   */
  public static async changePassword(
    userId: string,
    payload: {
      currentPassword?: string;
      newPassword?: string;
    }
  ) {
    const currentPassword = payload.currentPassword || '';
    const newPassword = payload.newPassword || '';

    if (!currentPassword || !newPassword) {
      throw createHttpError('Kata sandi saat ini dan kata sandi baru wajib diisi', 400);
    }

    if (newPassword.length < 6) {
      throw createHttpError('Kata sandi baru minimal 6 karakter', 400);
    }

    if (currentPassword === newPassword) {
      throw createHttpError('Kata sandi baru harus berbeda dari kata sandi saat ini', 400);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw createHttpError('Pengguna tidak ditemukan', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw createHttpError('Kata sandi saat ini tidak sesuai', 400);
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    return { updated: true };
  }
}
