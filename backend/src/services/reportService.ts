import { prisma } from '../prisma.js';
import {
  BookingRequestStatus,
  InvoiceStatus,
  PaymentStatus,
  RoomStatus,
  TenantStatus,
} from '../types/index.js';
import { formatJakartaDate } from '../utils/format.js';

/**
 * Escapes CSV cell values and guards against Excel formula injection (=, +, -, @, tab, CR)
 */
function csvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export class ReportService {
  /**
   * Get operational dashboard summary
   */
  public static async getDashboardStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [
      totalRooms,
      occupiedRooms,
      availableRooms,
      repairRooms,
      activeTenants,
      unpaidInvoicesCount,
      pendingVerificationsCount,
      pendingBookingsCount,
      verifiedPaymentsThisMonth,
      monthlyRevenueData,
      recentVerifications,
      recentDamageReports,
      recentBookings,
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { status: RoomStatus.TERISI } }),
      prisma.room.count({ where: { status: RoomStatus.TERSEDIA } }),
      prisma.room.count({ where: { status: RoomStatus.DALAM_PERBAIKAN } }),
      prisma.tenant.count({ where: { status: TenantStatus.AKTIF } }),
      prisma.invoice.count({
        where: {
          status: { in: [InvoiceStatus.BELUM_BAYAR, InvoiceStatus.TERLAMBAT] },
        },
      }),
      prisma.payment.count({
        where: { status: PaymentStatus.MENUNGGU_VERIFIKASI },
      }),
      prisma.bookingRequest.count({
        where: { status: BookingRequestStatus.MENUNGGU_PERSETUJUAN },
      }),
      prisma.payment.aggregate({
        where: {
          status: PaymentStatus.DITERIMA,
          verificationTime: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        _sum: { amount: true },
      }),
      this.getMonthlyRevenueTrend(6),
      prisma.payment.findMany({
        where: { status: PaymentStatus.MENUNGGU_VERIFIKASI },
        include: {
          invoice: {
            include: { tenant: true, room: true },
          },
        },
        orderBy: { uploadTime: 'desc' },
        take: 5,
      }),
      prisma.damageReport.findMany({
        include: { tenant: true, room: true },
        orderBy: { reportedAt: 'desc' },
        take: 5,
      }),
      prisma.bookingRequest.findMany({
        where: { status: BookingRequestStatus.MENUNGGU_PERSETUJUAN },
        include: {
          room: { select: { id: true, roomNumber: true, type: true, price: true } },
          tenant: { select: { id: true, name: true, room: { select: { roomNumber: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalRooms,
      occupiedRooms,
      availableRooms,
      repairRooms,
      activeTenants,
      unpaidInvoicesCount,
      pendingVerificationsCount,
      pendingBookingsCount,
      revenueThisMonth: verifiedPaymentsThisMonth._sum.amount || 0,
      monthlyRevenueData,
      recentVerifications,
      recentDamageReports,
      recentBookings,
    };
  }

  /**
   * Monthly revenue trends for Recharts (parallelized queries)
   */
  public static async getMonthlyRevenueTrend(monthsBack = 6) {
    const now = new Date();
    const buckets = Array.from({ length: monthsBack }, (_, idx) => {
      const offset = monthsBack - 1 - idx;
      const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 0, 23, 59, 59, 999);
      const monthName = start.toLocaleDateString('id-ID', {
        month: 'short',
        year: 'numeric',
      });
      return { start, end, monthName };
    });

    const aggregates = await Promise.all(
      buckets.map((b) =>
        prisma.payment.aggregate({
          where: {
            status: PaymentStatus.DITERIMA,
            verificationTime: {
              gte: b.start,
              lte: b.end,
            },
          },
          _sum: { amount: true },
        })
      )
    );

    return buckets.map((b, i) => ({
      month: b.monthName,
      total: aggregates[i]._sum.amount || 0,
    }));
  }

  /**
   * Get detailed revenue report with filters
   */
  public static async getRevenueReport(filter?: {
    startDate?: string;
    endDate?: string;
    search?: string;
  }) {
    const where: any = {
      status: PaymentStatus.DITERIMA,
    };

    if (filter?.startDate || filter?.endDate) {
      where.verificationTime = {};
      if (filter.startDate) {
        where.verificationTime.gte = new Date(filter.startDate);
      }
      if (filter.endDate) {
        const end = new Date(filter.endDate);
        end.setHours(23, 59, 59, 999);
        where.verificationTime.lte = end;
      }
    }

    if (filter?.search) {
      where.invoice = {
        OR: [
          { invoiceCode: { contains: filter.search } },
          { tenant: { name: { contains: filter.search } } },
          { room: { roomNumber: { contains: filter.search } } },
        ],
      };
    }

    const [payments, totalAggregate] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          invoice: {
            include: {
              tenant: true,
              room: true,
            },
          },
          verifiedByUser: {
            select: { name: true, email: true },
          },
        },
        orderBy: { verificationTime: 'desc' },
      }),
      prisma.payment.aggregate({
        where,
        _sum: { amount: true },
      }),
    ]);

    const roomBreakdown: Record<string, { roomNumber: string; type: string; total: number }> = {};
    for (const p of payments) {
      const roomNum = p.invoice.room.roomNumber;
      if (!roomBreakdown[roomNum]) {
        roomBreakdown[roomNum] = {
          roomNumber: roomNum,
          type: p.invoice.room.type,
          total: 0,
        };
      }
      roomBreakdown[roomNum].total += p.amount;
    }

    return {
      payments,
      totalRevenue: totalAggregate._sum.amount || 0,
      roomBreakdown: Object.values(roomBreakdown),
    };
  }

  /**
   * Export revenue report as formula-safe CSV with Asia/Jakarta timestamps
   */
  public static async generateCsvReport(filter?: {
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<string> {
    const { payments } = await this.getRevenueReport(filter);

    const headers = [
      'Kode Tagihan',
      'Penghuni',
      'Nomor Kamar',
      'Tipe Kamar',
      'Periode',
      'Nominal (Rp)',
      'Waktu Upload (WIB)',
      'Waktu Verifikasi (WIB)',
      'Admin Verifikator',
    ];

    const rows = payments.map((p) => [
      csvCell(p.invoice.invoiceCode),
      csvCell(p.invoice.tenant.name),
      csvCell(p.invoice.room.roomNumber),
      csvCell(p.invoice.room.type),
      csvCell(p.invoice.period),
      p.amount,
      csvCell(formatJakartaDate(p.uploadTime)),
      csvCell(p.verificationTime ? formatJakartaDate(p.verificationTime) : ''),
      csvCell(p.verifiedByUser?.name || 'Admin'),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}
