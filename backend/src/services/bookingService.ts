import bcrypt from 'bcryptjs';
import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../prisma.js';
import {
  AuthUser,
  BookingRequestStatus,
  BookingRequestType,
  InvoiceStatus,
  NotificationType,
  OccupancyStatus,
  RoomStatus,
  TenantStatus,
  UserRole,
} from '../types/index.js';
import { generateUniqueInvoiceCode } from '../utils/invoiceCode.js';
import { NotificationService } from './notificationService.js';

const DEFAULT_NEW_TENANT_PASSWORD = 'penghuni123';

const safeReviewerSelect = {
  id: true,
  name: true,
  email: true,
};

function createHttpError(message: string, status = 400): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

async function generateUniqueBookingCode(
  db: PrismaClient | Prisma.TransactionClient,
  yearMonth: string
): Promise<string> {
  const prefix = `BKG-${yearMonth}-`;
  const existing = await db.bookingRequest.findMany({
    where: {
      bookingCode: { startsWith: prefix },
    },
    select: { bookingCode: true },
  });

  let maxSeq = 0;
  for (const row of existing) {
    const suffix = row.bookingCode.slice(prefix.length);
    const num = parseInt(suffix, 10);
    if (Number.isFinite(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  let nextSeq = maxSeq + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (
    await db.bookingRequest.findUnique({
      where: { bookingCode: candidate },
      select: { id: true },
    })
  ) {
    nextSeq++;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }

  return candidate;
}

function formatPeriodIndonesian(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

function formatShortDateIndonesian(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateLeaseEndDate(startDate: Date, durationMonths: number): Date {
  const start = new Date(startDate);
  const months = Math.max(1, Number(durationMonths) || 1);
  const targetYear = start.getFullYear();
  const targetMonth = start.getMonth() + months;
  const day = start.getDate();
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  return new Date(targetYear, targetMonth, Math.min(day, lastDayOfTargetMonth));
}

function withPlannedEndDate<T extends { plannedMoveInDate: Date; durationMonths: number }>(
  booking: T
): T & { plannedEndDate: Date } {
  return {
    ...booking,
    plannedEndDate: calculateLeaseEndDate(booking.plannedMoveInDate, booking.durationMonths),
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export class BookingService {
  /**
   * Create a new rental or room-transfer request (supports guest or authenticated tenant)
   */
  public static async createBooking(
    payload: {
      roomId: string;
      applicantName?: string;
      applicantEmail?: string;
      applicantPhone?: string;
      plannedMoveInDate?: string;
      durationMonths?: number;
      notes?: string;
    },
    authUser?: AuthUser
  ) {
    if (authUser?.role === UserRole.ADMIN) {
      throw createHttpError(
        'Akun pengelola tidak dapat mengajukan sewa. Kelola penempatan kamar melalui menu Data Penghuni.',
        403
      );
    }

    if (!payload.roomId) {
      throw createHttpError('Kamar tujuan wajib dipilih', 400);
    }

    const durationMonths =
      payload.durationMonths !== undefined ? Number(payload.durationMonths) : 1;
    if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 24) {
      throw createHttpError('Durasi rencana sewa harus antara 1 sampai 24 bulan', 400);
    }

    const moveInDate = payload.plannedMoveInDate
      ? new Date(payload.plannedMoveInDate)
      : new Date();
    if (Number.isNaN(moveInDate.getTime())) {
      throw createHttpError('Tanggal rencana masuk tidak valid', 400);
    }

    // Disallow dates earlier than today (allow 1 day tolerance for timezone offsets)
    const todayFloor = new Date();
    todayFloor.setHours(0, 0, 0, 0);
    todayFloor.setDate(todayFloor.getDate() - 1);
    if (moveInDate < todayFloor) {
      throw createHttpError('Tanggal rencana masuk tidak boleh di masa lalu', 400);
    }

    const room = await prisma.room.findUnique({
      where: { id: payload.roomId },
      include: {
        tenants: {
          where: { status: TenantStatus.AKTIF },
          select: { id: true, name: true },
        },
      },
    });

    if (!room) {
      throw createHttpError('Unit kamar yang dipilih tidak ditemukan', 404);
    }

    if (room.status !== RoomStatus.TERSEDIA || room.tenants.length > 0) {
      throw createHttpError(
        `Kamar ${room.roomNumber} saat ini tidak tersedia untuk diajukan`,
        400
      );
    }

    let tenantId: string | null = null;
    let requestType: BookingRequestType = BookingRequestType.SEWA_BARU;
    let applicantName = '';
    let applicantEmail = '';
    let applicantPhone = '';
    let currentRoomNumber: string | null = null;

    if (authUser && authUser.role === UserRole.TENANT) {
      if (!authUser.tenantId) {
        throw createHttpError('Profil penghuni tidak ditemukan untuk akun Anda', 400);
      }

      const tenant = await prisma.tenant.findUnique({
        where: { id: authUser.tenantId },
        include: { room: true },
      });

      if (!tenant) {
        throw createHttpError('Data penghuni tidak ditemukan', 404);
      }

      if (tenant.status === TenantStatus.AKTIF && tenant.roomId === room.id) {
        throw createHttpError('Anda sudah menempati kamar ini saat ini', 400);
      }

      const existingPending = await prisma.bookingRequest.findFirst({
        where: {
          tenantId: tenant.id,
          status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
        },
        include: { room: true },
      });

      if (existingPending) {
        throw createHttpError(
          `Anda masih memiliki pengajuan aktif untuk Kamar ${existingPending.room.roomNumber} (${existingPending.bookingCode}). Batalkan pengajuan tersebut terlebih dahulu jika ingin memilih unit lain.`,
          400
        );
      }

      tenantId = tenant.id;
      requestType =
        tenant.status === TenantStatus.AKTIF && tenant.roomId
          ? BookingRequestType.PINDAH_KAMAR
          : BookingRequestType.SEWA_BARU;
      currentRoomNumber = tenant.room?.roomNumber || null;
      applicantName = tenant.name;
      applicantEmail = tenant.email.toLowerCase();
      applicantPhone = (payload.applicantPhone || tenant.phone || '').trim();

      if (applicantPhone.length < 8) {
        throw createHttpError('Nomor WhatsApp aktif minimal 8 digit wajib diisi', 400);
      }
    } else {
      // Guest submission
      applicantName = (payload.applicantName || '').trim();
      applicantEmail = (payload.applicantEmail || '').trim().toLowerCase();
      applicantPhone = (payload.applicantPhone || '').trim();

      if (applicantName.length < 2) {
        throw createHttpError('Nama lengkap pemohon wajib diisi', 400);
      }

      if (!isValidEmail(applicantEmail)) {
        throw createHttpError('Format alamat email tidak valid', 400);
      }

      if (applicantPhone.replace(/\D/g, '').length < 8) {
        throw createHttpError('Nomor WhatsApp aktif wajib diisi (minimal 8 digit)', 400);
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: applicantEmail },
        select: { id: true, role: true },
      });

      if (existingUser) {
        if (existingUser.role === UserRole.ADMIN) {
          throw createHttpError(
            'Email ini terdaftar sebagai akun pengelola dan tidak dapat digunakan untuk pengajuan sewa.',
            400
          );
        }
        throw createHttpError(
          'Email ini sudah terdaftar sebagai akun penghuni. Silakan masuk ke portal terlebih dahulu agar pengajuan terhubung ke akun Anda.',
          400
        );
      }

      const existingPendingByEmail = await prisma.bookingRequest.findFirst({
        where: {
          applicantEmail,
          status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
        },
        include: { room: true },
      });

      if (existingPendingByEmail) {
        throw createHttpError(
          `Email ini sudah memiliki pengajuan yang menunggu persetujuan untuk Kamar ${existingPendingByEmail.room.roomNumber} (${existingPendingByEmail.bookingCode}).`,
          400
        );
      }
    }

    const now = new Date();
    const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const bookingCode = await generateUniqueBookingCode(prisma, yearMonth);

    const booking = await prisma.bookingRequest.create({
      data: {
        bookingCode,
        roomId: room.id,
        tenantId,
        requestType,
        applicantName,
        applicantEmail,
        applicantPhone,
        plannedMoveInDate: moveInDate,
        durationMonths,
        notes: payload.notes?.trim() || null,
        status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
      },
      include: {
        room: {
          select: {
            id: true,
            roomNumber: true,
            type: true,
            price: true,
            status: true,
            facilities: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            status: true,
            roomId: true,
            room: { select: { id: true, roomNumber: true, type: true } },
          },
        },
      },
    });

    const title =
      requestType === BookingRequestType.PINDAH_KAMAR
        ? `Pengajuan Pindah Kamar: ${currentRoomNumber || 'Unit Lama'} → ${room.roomNumber}`
        : `Pengajuan Sewa Baru: Kamar ${room.roomNumber}`;

    const message =
      requestType === BookingRequestType.PINDAH_KAMAR
        ? `${applicantName} mengajukan pindah dari Kamar ${currentRoomNumber || '-'} ke Kamar ${room.roomNumber} (${room.type}).`
        : `${applicantName} (${tenantId ? 'Penghuni Terdaftar' : 'Calon Penghuni Baru'}) mengajukan sewa Kamar ${room.roomNumber} (${room.type}).`;

    await NotificationService.createNotification({
      role: 'ADMIN',
      type: NotificationType.BOOKING_NEW,
      title,
      message,
      link: '/admin/bookings',
    });

    return withPlannedEndDate(booking);
  }

  /**
   * List bookings (ADMIN sees all with filters; TENANT sees strictly their own)
   */
  public static async getBookings(
    filter: {
      status?: string;
      requestType?: string;
      search?: string;
      page?: number;
      limit?: number;
    },
    authUser: AuthUser
  ) {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (authUser.role === UserRole.TENANT) {
      if (!authUser.tenantId) {
        return { items: [], total: 0, page, totalPages: 0, pendingCount: 0 };
      }
      where.tenantId = authUser.tenantId;
    }

    if (filter.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }

    if (filter.requestType && filter.requestType !== 'ALL') {
      where.requestType = filter.requestType;
    }

    if (filter.search) {
      where.OR = [
        { bookingCode: { contains: filter.search } },
        { applicantName: { contains: filter.search } },
        { applicantEmail: { contains: filter.search } },
        { applicantPhone: { contains: filter.search } },
        { room: { roomNumber: { contains: filter.search } } },
      ];
    }

    const pendingWhere: any = {
      status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
    };
    if (authUser.role === UserRole.TENANT && authUser.tenantId) {
      pendingWhere.tenantId = authUser.tenantId;
    }

    const [items, total, pendingCount] = await Promise.all([
      prisma.bookingRequest.findMany({
        where,
        include: {
          room: {
            select: {
              id: true,
              roomNumber: true,
              type: true,
              price: true,
              status: true,
              facilities: true,
            },
          },
          tenant: {
            select: {
              id: true,
              name: true,
              status: true,
              roomId: true,
              room: { select: { id: true, roomNumber: true, type: true } },
            },
          },
          reviewedByUser: {
            select: safeReviewerSelect,
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.bookingRequest.count({ where }),
      prisma.bookingRequest.count({ where: pendingWhere }),
    ]);

    return {
      items: items.map(withPlannedEndDate),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      pendingCount,
    };
  }

  /**
   * Cancel a pending booking request (TENANT owner only)
   */
  public static async cancelBooking(bookingId: string, authUser: AuthUser) {
    if (!authUser.tenantId) {
      throw createHttpError('Akses ditolak', 403);
    }

    const existing = await prisma.bookingRequest.findUnique({
      where: { id: bookingId },
    });

    if (!existing) {
      throw createHttpError('Pengajuan sewa tidak ditemukan', 404);
    }

    if (existing.tenantId !== authUser.tenantId) {
      throw createHttpError('Anda tidak memiliki izin membatalkan pengajuan ini', 403);
    }

    if (existing.status !== BookingRequestStatus.MENUNGGU_PERSETUJUAN) {
      throw createHttpError(
        'Hanya pengajuan berstatus Menunggu Persetujuan yang dapat dibatalkan',
        400
      );
    }

    const cancelled = await prisma.bookingRequest.update({
      where: { id: bookingId },
      data: { status: BookingRequestStatus.DIBATALKAN },
      include: {
        room: {
          select: {
            id: true,
            roomNumber: true,
            type: true,
            price: true,
            status: true,
          },
        },
      },
    });

    return withPlannedEndDate(cancelled);
  }

  /**
   * Admin reviews a pending booking request: APPROVE or REJECT
   */
  public static async reviewBooking(
    bookingId: string,
    payload: {
      action: 'APPROVE' | 'REJECT';
      rejectionReason?: string;
      adminNotes?: string;
      generateInitialInvoice?: boolean;
    },
    adminUser: AuthUser
  ) {
    if (payload.action !== 'APPROVE' && payload.action !== 'REJECT') {
      throw createHttpError('Aksi harus berupa APPROVE atau REJECT', 400);
    }

    if (payload.action === 'REJECT' && !payload.rejectionReason?.trim()) {
      throw createHttpError('Alasan penolakan wajib diisi', 400);
    }

    const shouldGenerateInvoice = payload.generateInitialInvoice !== false;

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.bookingRequest.findUnique({
        where: { id: bookingId },
        include: {
          room: true,
          tenant: {
            include: { room: true },
          },
        },
      });

      if (!booking) {
        throw createHttpError('Data pengajuan sewa tidak ditemukan', 404);
      }

      if (booking.status !== BookingRequestStatus.MENUNGGU_PERSETUJUAN) {
        throw createHttpError('Pengajuan ini sudah diproses sebelumnya', 400);
      }

      if (payload.action === 'REJECT') {
        const rejected = await tx.bookingRequest.update({
          where: { id: booking.id },
          data: {
            status: BookingRequestStatus.DITOLAK,
            rejectionReason: payload.rejectionReason!.trim(),
            adminNotes: payload.adminNotes?.trim() || null,
            reviewedByUserId: adminUser.id,
            reviewedAt: new Date(),
          },
          include: {
            room: true,
            tenant: true,
            reviewedByUser: { select: safeReviewerSelect },
          },
        });

        return {
          booking: rejected,
          targetUserId: booking.tenant?.userId || null,
          createdAccountInfo: null,
          invoice: null,
          competingCancelled: [] as { userId: string | null; roomNumber: string }[],
        };
      }

      // APPROVE flow: verify room is still genuinely available
      const freshRoom = await tx.room.findUnique({
        where: { id: booking.roomId },
        include: {
          tenants: {
            where: { status: TenantStatus.AKTIF },
            select: { id: true, name: true },
          },
        },
      });

      if (!freshRoom) {
        throw createHttpError('Kamar tujuan sudah tidak ditemukan', 404);
      }

      if (freshRoom.status !== RoomStatus.TERSEDIA || freshRoom.tenants.length > 0) {
        throw createHttpError(
          `Kamar ${freshRoom.roomNumber} sudah tidak tersedia (${
            freshRoom.tenants.length > 0
              ? `ditempati oleh ${freshRoom.tenants[0].name}`
              : freshRoom.status
          }).`,
          400
        );
      }

      let tenantRecord: { id: string; userId: string; name: string; email: string };
      let createdAccountInfo: { email: string; defaultPassword: string } | null = null;
      const leaseStart = new Date(booking.plannedMoveInDate);
      const leaseEnd = calculateLeaseEndDate(leaseStart, booking.durationMonths || 1);

      if (booking.tenantId) {
        const existingTenant = await tx.tenant.findUnique({
          where: { id: booking.tenantId },
        });

        if (!existingTenant) {
          throw createHttpError('Data akun penghuni pemohon tidak ditemukan', 404);
        }

        // If moving from an old room, release it and close old occupancy
        if (existingTenant.roomId && existingTenant.roomId !== freshRoom.id) {
          const otherActiveInOld = await tx.tenant.count({
            where: {
              roomId: existingTenant.roomId,
              status: TenantStatus.AKTIF,
              id: { not: existingTenant.id },
            },
          });

          if (otherActiveInOld === 0) {
            await tx.room.update({
              where: { id: existingTenant.roomId },
              data: { status: RoomStatus.TERSEDIA },
            });
          }

          await tx.roomOccupancy.updateMany({
            where: {
              tenantId: existingTenant.id,
              roomId: existingTenant.roomId,
              status: OccupancyStatus.AKTIF,
            },
            data: {
              status: OccupancyStatus.SELESAI,
              endDate: new Date(),
            },
          });
        }

        const updatedTenant = await tx.tenant.update({
          where: { id: existingTenant.id },
          data: {
            status: TenantStatus.AKTIF,
            roomId: freshRoom.id,
            phone: booking.applicantPhone || existingTenant.phone,
            leaseStartDate: leaseStart,
            leaseEndDate: leaseEnd,
          },
        });

        await tx.user.update({
          where: { id: existingTenant.userId },
          data: { phone: booking.applicantPhone || existingTenant.phone },
        });

        tenantRecord = {
          id: updatedTenant.id,
          userId: updatedTenant.userId,
          name: updatedTenant.name,
          email: updatedTenant.email,
        };
      } else {
        // Brand-new guest applicant -> create User + Tenant
        const existingUser = await tx.user.findUnique({
          where: { email: booking.applicantEmail },
        });

        if (existingUser) {
          throw createHttpError(
            `Email ${booking.applicantEmail} sudah digunakan oleh akun lain di sistem.`,
            400
          );
        }

        const passwordHash = await bcrypt.hash(DEFAULT_NEW_TENANT_PASSWORD, 10);
        const createdUser = await tx.user.create({
          data: {
            email: booking.applicantEmail,
            name: booking.applicantName,
            phone: booking.applicantPhone,
            passwordHash,
            role: UserRole.TENANT,
          },
        });

        const createdTenant = await tx.tenant.create({
          data: {
            userId: createdUser.id,
            roomId: freshRoom.id,
            name: booking.applicantName,
            email: booking.applicantEmail,
            phone: booking.applicantPhone,
            status: TenantStatus.AKTIF,
            leaseStartDate: leaseStart,
            leaseEndDate: leaseEnd,
          },
        });

        tenantRecord = {
          id: createdTenant.id,
          userId: createdUser.id,
          name: createdTenant.name,
          email: createdTenant.email,
        };

        createdAccountInfo = {
          email: createdUser.email,
          defaultPassword: DEFAULT_NEW_TENANT_PASSWORD,
        };
      }

      // Mark room TERISI and open RoomOccupancy with planned endDate
      await tx.room.update({
        where: { id: freshRoom.id },
        data: { status: RoomStatus.TERISI },
      });

      await tx.roomOccupancy.create({
        data: {
          tenantId: tenantRecord.id,
          roomId: freshRoom.id,
          startDate: leaseStart,
          endDate: leaseEnd,
          status: OccupancyStatus.AKTIF,
        },
      });

      // Optionally generate (or refresh stale unpaid) initial invoice for the move-in month
      let createdInvoice: any = null;
      if (shouldGenerateInvoice) {
        const periodLabel = formatPeriodIndonesian(leaseStart);
        const now = new Date();
        const dueDate = leaseStart > now ? new Date(leaseStart) : new Date(now);
        dueDate.setDate(dueDate.getDate() + 3);
        dueDate.setHours(23, 59, 59, 0);

        const leaseRangeLabel = `${formatShortDateIndonesian(leaseStart)} – ${formatShortDateIndonesian(
          leaseEnd
        )} (${booking.durationMonths} bln)`;
        const invoiceDesc =
          booking.requestType === BookingRequestType.PINDAH_KAMAR
            ? `Tagihan sewa pindah kamar ke Kamar ${freshRoom.roomNumber} (${booking.bookingCode} · ${leaseRangeLabel})`
            : `Tagihan sewa awal Kamar ${freshRoom.roomNumber} (${booking.bookingCode} · ${leaseRangeLabel})`;

        const existingInvoice = await tx.invoice.findFirst({
          where: {
            tenantId: tenantRecord.id,
            roomId: freshRoom.id,
            period: periodLabel,
          },
        });

        if (!existingInvoice) {
          const yearMonth = `${leaseStart.getFullYear()}${String(
            leaseStart.getMonth() + 1
          ).padStart(2, '0')}`;
          const invoiceCode = await generateUniqueInvoiceCode(tx, yearMonth);

          createdInvoice = await tx.invoice.create({
            data: {
              invoiceCode,
              tenantId: tenantRecord.id,
              roomId: freshRoom.id,
              period: periodLabel,
              amount: freshRoom.price,
              dueDate,
              description: invoiceDesc,
              status: InvoiceStatus.BELUM_BAYAR,
            },
          });
        } else if (
          existingInvoice.status === InvoiceStatus.BELUM_BAYAR ||
          existingInvoice.status === InvoiceStatus.TERLAMBAT ||
          existingInvoice.status === InvoiceStatus.DITOLAK
        ) {
          // Refresh any pre-existing unpaid/overdue invoice for the same month so the newly approved booking starts cleanly as BELUM_BAYAR
          createdInvoice = await tx.invoice.update({
            where: { id: existingInvoice.id },
            data: {
              amount: freshRoom.price,
              dueDate,
              description: invoiceDesc,
              status: InvoiceStatus.BELUM_BAYAR,
              reminderH3Sent: false,
              reminderH0Sent: false,
            },
          });
        }
      }

      // Approve this booking
      const approvedBooking = await tx.bookingRequest.update({
        where: { id: booking.id },
        data: {
          status: BookingRequestStatus.DISETUJUI,
          tenantId: tenantRecord.id,
          adminNotes: payload.adminNotes?.trim() || null,
          reviewedByUserId: adminUser.id,
          reviewedAt: new Date(),
        },
        include: {
          room: true,
          tenant: { include: { room: true } },
          reviewedByUser: { select: safeReviewerSelect },
        },
      });

      // Auto-reject any competing pending bookings for the exact same room
      const competing = await tx.bookingRequest.findMany({
        where: {
          roomId: freshRoom.id,
          id: { not: booking.id },
          status: BookingRequestStatus.MENUNGGU_PERSETUJUAN,
        },
        include: {
          tenant: { select: { userId: true } },
        },
      });

      if (competing.length > 0) {
        await tx.bookingRequest.updateMany({
          where: {
            id: { in: competing.map((c) => c.id) },
          },
          data: {
            status: BookingRequestStatus.DITOLAK,
            rejectionReason: `Kamar ${freshRoom.roomNumber} telah dialokasikan kepada pengajuan lain yang disetujui lebih dahulu.`,
            reviewedByUserId: adminUser.id,
            reviewedAt: new Date(),
          },
        });
      }

      return {
        booking: approvedBooking,
        targetUserId: tenantRecord.userId,
        createdAccountInfo,
        invoice: createdInvoice,
        competingCancelled: competing.map((c) => ({
          userId: c.tenant?.userId || null,
          roomNumber: freshRoom.roomNumber,
        })),
      };
    });

    // Dispatch post-commit notifications
    if (payload.action === 'REJECT' && result.targetUserId) {
      await NotificationService.createNotification({
        userId: result.targetUserId,
        role: 'TENANT',
        type: NotificationType.BOOKING_REJECTED,
        title: `Pengajuan Kamar ${result.booking.room.roomNumber} Ditolak`,
        message: `Pengajuan ${result.booking.bookingCode} belum dapat disetujui. Alasan: ${result.booking.rejectionReason}`,
        link: '/tenant/catalog',
      });
    }

    if (payload.action === 'APPROVE') {
      if (result.targetUserId) {
        await NotificationService.createNotification({
          userId: result.targetUserId,
          role: 'TENANT',
          type: NotificationType.BOOKING_APPROVED,
          title: `Pengajuan Kamar ${result.booking.room.roomNumber} Disetujui`,
          message: result.invoice
            ? `Selamat! Kamar ${result.booking.room.roomNumber} telah dialokasikan untuk Anda dan tagihan awal ${result.invoice.invoiceCode} telah diterbitkan.`
            : `Selamat! Kamar ${result.booking.room.roomNumber} telah dialokasikan untuk Anda.`,
          link: result.invoice ? '/tenant/invoices' : '/tenant/my-room',
        });
      }

      for (const comp of result.competingCancelled) {
        if (comp.userId) {
          await NotificationService.createNotification({
            userId: comp.userId,
            role: 'TENANT',
            type: NotificationType.BOOKING_REJECTED,
            title: `Kamar ${comp.roomNumber} Sudah Terisi`,
            message: `Pengajuan Anda untuk Kamar ${comp.roomNumber} otomatis dibatalkan karena unit telah dialokasikan. Silakan pilih unit lain di Katalog Kamar.`,
            link: '/tenant/catalog',
          });
        }
      }
    }

    return {
      booking: withPlannedEndDate(result.booking),
      invoice: result.invoice,
      createdAccountInfo: result.createdAccountInfo,
    };
  }
}
