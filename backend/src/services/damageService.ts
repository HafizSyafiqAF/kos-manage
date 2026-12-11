import path from 'path';
import fs from 'fs';
import { prisma } from '../prisma.js';
import { DamageStatus, NotificationType, TenantStatus } from '../types/index.js';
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

export class DamageService {
  public static async createReport(params: {
    tenantId: string;
    category: string;
    title: string;
    description: string;
    file?: Express.Multer.File;
  }) {
    const { tenantId, category, title, description, file } = params;

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { room: true },
    });

    if (!tenant || tenant.status !== TenantStatus.AKTIF || !tenant.roomId) {
      safeUnlink(file?.path);
      throw new Error(
        'Hanya penghuni berstatus aktif dengan kamar terdaftar yang dapat mengirim laporan kerusakan'
      );
    }

    let photoUrl: string | null = null;
    if (file) {
      photoUrl = path.relative(config.uploadDir, file.path).replace(/\\/g, '/');
    }

    try {
      const report = await prisma.damageReport.create({
        data: {
          tenantId,
          roomId: tenant.roomId,
          category,
          title,
          description,
          photoUrl,
          status: DamageStatus.BARU,
        },
        include: {
          tenant: true,
          room: true,
        },
      });

      await prisma.notification.create({
        data: {
          role: 'ADMIN',
          type: NotificationType.DAMAGE_REPORT_NEW,
          title: 'Laporan Kerusakan Baru',
          message: `${tenant.name} (Kamar ${tenant.room?.roomNumber}) melaporkan kerusakan: ${title} [${category}].`,
          link: '/admin/damage-reports',
        },
      });

      return report;
    } catch (err) {
      safeUnlink(file?.path);
      throw err;
    }
  }

  public static async getAllReports(filter?: {
    status?: string;
    category?: string;
    tenantId?: string;
    search?: string;
  }) {
    const where: any = {};

    if (filter?.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }

    if (filter?.category && filter.category !== 'ALL') {
      where.category = filter.category;
    }

    if (filter?.tenantId) {
      where.tenantId = filter.tenantId;
    }

    if (filter?.search) {
      where.OR = [
        { title: { contains: filter.search } },
        { description: { contains: filter.search } },
        { room: { roomNumber: { contains: filter.search } } },
        { tenant: { name: { contains: filter.search } } },
      ];
    }

    return prisma.damageReport.findMany({
      where,
      include: {
        tenant: true,
        room: true,
        updates: {
          include: { admin: { select: { id: true, name: true } } },
          orderBy: { timestamp: 'desc' },
        },
      },
      orderBy: { reportedAt: 'desc' },
    });
  }

  public static async updateReportStatus(params: {
    reportId: string;
    adminId: string;
    newStatus: DamageStatus;
    adminNotes?: string;
  }) {
    const { reportId, adminId, newStatus, adminNotes } = params;

    const existing = await prisma.damageReport.findUnique({
      where: { id: reportId },
      include: {
        tenant: true,
        room: true,
      },
    });

    if (!existing) {
      throw new Error('Laporan kerusakan tidak ditemukan');
    }

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.damageReport.update({
        where: { id: reportId },
        data: { status: newStatus },
      });

      await tx.damageReportUpdate.create({
        data: {
          damageReportId: reportId,
          adminId,
          previousStatus: existing.status,
          newStatus,
          adminNotes: adminNotes || null,
        },
      });

      await tx.notification.create({
        data: {
          userId: existing.tenant.userId,
          role: 'TENANT',
          type: NotificationType.DAMAGE_REPORT_UPDATED,
          title: 'Status Laporan Kerusakan Diperbarui',
          message: `Laporan Anda "${existing.title}" kini berstatus: ${newStatus}.${
            adminNotes ? ` Catatan admin: ${adminNotes}` : ''
          }`,
          link: '/tenant/damage-reports',
        },
      });

      return updated;
    });
  }
}
