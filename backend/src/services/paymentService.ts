import path from 'path';
import fs from 'fs';
import { prisma } from '../prisma.js';
import {
  InvoiceStatus,
  NotificationType,
  PaymentStatus,
  UserRole,
} from '../types/index.js';
import { WhatsAppService } from './whatsappService.js';
import { formatRupiah } from '../utils/format.js';
import { config } from '../config/index.js';

function safeUnlink(filePath?: string) {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export class PaymentService {
  /**
   * Submit payment proof by tenant
   */
  public static async uploadPaymentProof(params: {
    invoiceId: string;
    tenantId: string;
    file: Express.Multer.File;
    userId: string;
  }) {
    const { invoiceId, tenantId, file, userId } = params;

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        tenant: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        room: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!invoice) {
      safeUnlink(file.path);
      throw new Error('Tagihan tidak ditemukan');
    }

    if (invoice.tenantId !== tenantId) {
      safeUnlink(file.path);
      throw new Error('Akses ditolak: Tagihan ini bukan milik Anda');
    }

    if (invoice.status === InvoiceStatus.LUNAS) {
      safeUnlink(file.path);
      throw new Error('Tagihan ini sudah berstatus LUNAS');
    }

    if (invoice.status === InvoiceStatus.MENUNGGU_VERIFIKASI) {
      safeUnlink(file.path);
      throw new Error(
        'Bukti pembayaran untuk tagihan ini sedang menunggu verifikasi oleh admin'
      );
    }

    const relativePath = path.relative(config.uploadDir, file.path).replace(/\\/g, '/');

    let result;
    try {
      result = await prisma.$transaction(async (tx) => {
        const payment = await tx.payment.create({
          data: {
            invoiceId: invoice.id,
            amount: invoice.amount,
            proofFileUrl: relativePath,
            proofOriginalName: file.originalname,
            proofMimeType: file.mimetype,
            proofFileSize: file.size,
            status: PaymentStatus.MENUNGGU_VERIFIKASI,
            uploadTime: new Date(),
          },
        });

        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            status: InvoiceStatus.MENUNGGU_VERIFIKASI,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'UPLOAD_PAYMENT_PROOF',
            entity: 'Payment',
            entityId: payment.id,
            details: JSON.stringify({
              invoiceCode: invoice.invoiceCode,
              amount: invoice.amount,
              fileName: file.filename,
            }),
          },
        });

        await tx.notification.create({
          data: {
            role: 'ADMIN',
            type: NotificationType.PAYMENT_NEW,
            title: 'Bukti Pembayaran Baru',
            message: `${invoice.tenant.name} mengunggah bukti pembayaran untuk kamar ${invoice.room.roomNumber} (${invoice.invoiceCode}) sejumlah ${formatRupiah(invoice.amount)}.`,
            link: `/admin/payments?search=${invoice.invoiceCode}`,
          },
        });

        return payment;
      });
    } catch (err) {
      safeUnlink(file.path);
      throw err;
    }

    WhatsAppService.sendPaymentNotification({
      paymentId: result.id,
      tenantName: invoice.tenant.name,
      roomNumber: invoice.room.roomNumber,
      invoiceCode: invoice.invoiceCode,
      period: invoice.period,
      amount: invoice.amount,
      uploadTime: result.uploadTime,
    }).catch((err) => {
      console.error('Background WhatsApp dispatch error:', err);
    });

    return result;
  }

  /**
   * Admin verifies payment (Approve or Reject)
   */
  public static async verifyPayment(params: {
    paymentId: string;
    adminId: string;
    action: 'APPROVE' | 'REJECT';
    rejectionReason?: string;
    note?: string;
  }) {
    const { paymentId, adminId, action, rejectionReason, note } = params;

    if (action === 'REJECT' && (!rejectionReason || !rejectionReason.trim())) {
      throw new Error('Alasan penolakan wajib diisi saat menolak pembayaran');
    }

    return await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: {
          invoice: {
            include: {
              tenant: {
                include: { user: { select: { id: true, name: true, email: true } } },
              },
              room: true,
            },
          },
        },
      });

      if (!payment) {
        throw new Error('Data pembayaran tidak ditemukan');
      }

      if (payment.status !== PaymentStatus.MENUNGGU_VERIFIKASI) {
        throw new Error(
          `Pembayaran tidak dapat diverifikasi karena status saat ini adalah ${payment.status}`
        );
      }

      const isApproved = action === 'APPROVE';
      const newPaymentStatus = isApproved ? PaymentStatus.DITERIMA : PaymentStatus.DITOLAK;
      const newInvoiceStatus = isApproved ? InvoiceStatus.LUNAS : InvoiceStatus.DITOLAK;

      let receiptNumber: string | null = null;
      if (isApproved) {
        const now = new Date();
        const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
        receiptNumber = `KWT-${ym}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      }

      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: newPaymentStatus,
          verificationTime: new Date(),
          verifiedByUserId: adminId,
          rejectionReason: isApproved ? null : rejectionReason,
          receiptNumber,
        },
      });

      await tx.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: newInvoiceStatus,
        },
      });

      await tx.paymentVerificationLog.create({
        data: {
          paymentId: payment.id,
          adminId,
          previousStatus: payment.status,
          newStatus: newPaymentStatus,
          reason: isApproved ? null : rejectionReason,
          note: note || null,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: isApproved ? 'APPROVE_PAYMENT' : 'REJECT_PAYMENT',
          entity: 'Payment',
          entityId: payment.id,
          details: JSON.stringify({
            invoiceCode: payment.invoice.invoiceCode,
            amount: payment.amount,
            reason: rejectionReason,
          }),
        },
      });

      await tx.notification.create({
        data: {
          userId: payment.invoice.tenant.userId,
          role: 'TENANT',
          type: isApproved
            ? NotificationType.PAYMENT_VERIFIED
            : NotificationType.PAYMENT_REJECTED,
          title: isApproved ? 'Pembayaran Diterima' : 'Pembayaran Ditolak',
          message: isApproved
            ? `Pembayaran Anda untuk tagihan ${payment.invoice.invoiceCode} (${payment.invoice.period}) telah diverifikasi LUNAS.`
            : `Pembayaran Anda untuk tagihan ${payment.invoice.invoiceCode} ditolak. Alasan: ${rejectionReason}`,
          link: `/tenant/invoices`,
        },
      });

      return updatedPayment;
    });
  }

  /**
   * Get payments awaiting verification for Admin
   */
  public static async getPendingVerifications(filter?: {
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filter?.page || 1;
    const limit = filter?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      status: PaymentStatus.MENUNGGU_VERIFIKASI,
    };

    if (filter?.search) {
      where.OR = [
        { invoice: { invoiceCode: { contains: filter.search } } },
        { invoice: { tenant: { name: { contains: filter.search } } } },
        { invoice: { room: { roomNumber: { contains: filter.search } } } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          invoice: {
            include: {
              tenant: true,
              room: true,
            },
          },
          deliveryLogs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { uploadTime: 'asc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get all payments with status filter and search for Admin
   */
  public static async getAllPayments(filter?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filter?.page || 1;
    const limit = filter?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filter?.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }

    if (filter?.search) {
      where.OR = [
        { invoice: { invoiceCode: { contains: filter.search } } },
        { invoice: { tenant: { name: { contains: filter.search } } } },
        { invoice: { room: { roomNumber: { contains: filter.search } } } },
      ];
    }

    const [items, total] = await Promise.all([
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
            select: { id: true, name: true, email: true },
          },
          verificationLogs: {
            orderBy: { timestamp: 'desc' },
          },
          deliveryLogs: {
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Secure receipt file verification with path traversal guard
   */
  public static async verifyReceiptAccess(params: {
    paymentId: string;
    userRole: UserRole;
    userId: string;
  }): Promise<{ filePath: string; mimeType: string; originalName: string }> {
    const { paymentId, userRole, userId } = params;

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        invoice: {
          include: { tenant: true },
        },
      },
    });

    if (!payment) {
      throw new Error('Data pembayaran tidak ditemukan');
    }

    if (userRole === UserRole.TENANT) {
      if (payment.invoice.tenant.userId !== userId) {
        throw new Error('Akses ditolak: Anda tidak memiliki izin mengakses bukti pembayaran ini');
      }
    }

    const uploadRoot = path.resolve(config.uploadDir);
    const fullPath = path.resolve(uploadRoot, payment.proofFileUrl);
    if (!fullPath.startsWith(uploadRoot + path.sep)) {
      throw new Error('Akses ditolak: Lokasi file bukti pembayaran tidak valid');
    }

    if (!fs.existsSync(fullPath)) {
      throw new Error('File fisik bukti pembayaran tidak ditemukan pada server');
    }

    return {
      filePath: fullPath,
      mimeType: payment.proofMimeType,
      originalName: payment.proofOriginalName,
    };
  }
}
