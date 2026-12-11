import { prisma } from '../prisma.js';
import { InvoiceStatus, NotificationType, TenantStatus } from '../types/index.js';
import { generateUniqueInvoiceCode } from '../utils/invoiceCode.js';

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
};

export class InvoiceService {
  /**
   * Automatically update overdue invoices where dueDate has passed and status is still BELUM_BAYAR
   */
  public static async checkAndApplyOverdueStatus() {
    const now = new Date();
    const overdueInvoices = await prisma.invoice.findMany({
      where: {
        dueDate: { lt: now },
        status: InvoiceStatus.BELUM_BAYAR,
      },
      select: { id: true },
    });

    if (overdueInvoices.length > 0) {
      await prisma.invoice.updateMany({
        where: {
          id: { in: overdueInvoices.map((inv) => inv.id) },
        },
        data: {
          status: InvoiceStatus.TERLAMBAT,
        },
      });
    }
  }

  public static async getAllInvoices(filter?: {
    search?: string;
    status?: string;
    period?: string;
    tenantId?: string;
    page?: number;
    limit?: number;
  }) {
    await this.checkAndApplyOverdueStatus();

    const page = filter?.page || 1;
    const limit = filter?.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filter?.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }

    if (filter?.period && filter.period !== 'ALL') {
      where.period = filter.period;
    }

    if (filter?.tenantId) {
      where.tenantId = filter.tenantId;
    }

    if (filter?.search) {
      where.OR = [
        { invoiceCode: { contains: filter.search } },
        { tenant: { name: { contains: filter.search } } },
        { room: { roomNumber: { contains: filter.search } } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          tenant: true,
          room: true,
          payments: {
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { dueDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.invoice.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  public static async getInvoiceById(id: string) {
    await this.checkAndApplyOverdueStatus();

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        tenant: {
          include: { user: { select: safeUserSelect } },
        },
        room: true,
        payments: {
          include: {
            verificationLogs: {
              include: { admin: { select: { id: true, name: true, email: true } } },
            },
            deliveryLogs: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!invoice) {
      throw new Error('Tagihan tidak ditemukan');
    }

    return invoice;
  }

  public static async createInvoice(data: {
    tenantId: string;
    period: string;
    amount: number;
    dueDate: Date | string;
    description?: string;
  }) {
    if (!Number.isFinite(data.amount) || data.amount <= 0) {
      throw new Error('Nominal tagihan harus lebih dari 0');
    }

    const dateObj = new Date(data.dueDate);
    if (Number.isNaN(dateObj.getTime())) {
      throw new Error('Format tanggal jatuh tempo tidak valid');
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
      include: { room: true },
    });

    if (!tenant) {
      throw new Error('Penghuni tidak ditemukan');
    }

    if (tenant.status !== TenantStatus.AKTIF) {
      throw new Error('Tagihan baru tidak dapat diterbitkan untuk penghuni berstatus nonaktif');
    }

    if (!tenant.roomId) {
      throw new Error('Penghuni belum memiliki kamar yang ditempati');
    }

    const existing = await prisma.invoice.findFirst({
      where: {
        tenantId: data.tenantId,
        period: data.period,
      },
    });

    if (existing) {
      throw new Error(
        `Tagihan untuk penghuni ${tenant.name} pada periode "${data.period}" sudah dibuat sebelumnya (${existing.invoiceCode})`
      );
    }

    const yearMonth = `${dateObj.getFullYear()}${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
    const invoiceCode = await generateUniqueInvoiceCode(prisma, yearMonth);

    const invoice = await prisma.invoice.create({
      data: {
        invoiceCode,
        tenantId: data.tenantId,
        roomId: tenant.roomId,
        period: data.period,
        amount: data.amount,
        dueDate: dateObj,
        description:
          data.description || `Tagihan sewa kamar ${tenant.room?.roomNumber} periode ${data.period}`,
        status: InvoiceStatus.BELUM_BAYAR,
      },
      include: {
        tenant: true,
        room: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: tenant.userId,
        role: 'TENANT',
        type: NotificationType.INVOICE_DUE,
        title: 'Tagihan Baru Diterbitkan',
        message: `Tagihan baru ${invoice.invoiceCode} periode ${invoice.period} sebesar Rp ${invoice.amount.toLocaleString(
          'id-ID'
        )} telah diterbitkan. Jatuh tempo: ${new Date(invoice.dueDate).toLocaleDateString('id-ID')}.`,
        link: '/tenant/invoices',
      },
    });

    return invoice;
  }

  public static async updateInvoice(
    id: string,
    data: {
      amount?: number;
      dueDate?: Date | string;
      description?: string;
    }
  ) {
    if (data.amount !== undefined && (!Number.isFinite(data.amount) || data.amount <= 0)) {
      throw new Error('Nominal tagihan harus lebih dari 0');
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      throw new Error('Tagihan tidak ditemukan');
    }

    if (invoice.status === InvoiceStatus.LUNAS) {
      throw new Error('Tagihan yang sudah LUNAS tidak dapat diedit');
    }

    if (invoice.status === InvoiceStatus.MENUNGGU_VERIFIKASI) {
      throw new Error('Tagihan yang sedang menunggu verifikasi bukti pembayaran tidak dapat diedit');
    }

    let parsedDueDate: Date | undefined;
    let nextStatus: string | undefined;

    if (data.dueDate !== undefined) {
      parsedDueDate = new Date(data.dueDate);
      if (Number.isNaN(parsedDueDate.getTime())) {
        throw new Error('Format tanggal jatuh tempo tidak valid');
      }

      // Reset TERLAMBAT -> BELUM_BAYAR when due date is extended into the future
      if (invoice.status === InvoiceStatus.TERLAMBAT && parsedDueDate > new Date()) {
        nextStatus = InvoiceStatus.BELUM_BAYAR;
      }
    }

    return prisma.invoice.update({
      where: { id },
      data: {
        amount: data.amount,
        dueDate: parsedDueDate,
        description: data.description,
        status: nextStatus,
      },
    });
  }
}
