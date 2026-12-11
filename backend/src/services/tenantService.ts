import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import {
  OccupancyStatus,
  RoomStatus,
  TenantStatus,
  UserRole,
} from '../types/index.js';

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
};

export class TenantService {
  public static async getAllTenants(filter?: {
    search?: string;
    status?: string;
    roomId?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filter?.page || 1;
    const limit = filter?.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filter?.search) {
      where.OR = [
        { name: { contains: filter.search } },
        { email: { contains: filter.search } },
        { phone: { contains: filter.search } },
        { room: { roomNumber: { contains: filter.search } } },
      ];
    }

    if (filter?.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }

    if (filter?.roomId && filter.roomId !== 'ALL') {
      where.roomId = filter.roomId;
    }

    const [items, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        include: {
          room: true,
          user: { select: safeUserSelect },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.tenant.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  public static async getTenantById(id: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        room: true,
        user: { select: safeUserSelect },
        occupancies: {
          include: { room: true },
          orderBy: { startDate: 'desc' },
        },
        invoices: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        damageReports: {
          orderBy: { reportedAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!tenant) {
      throw new Error('Data penghuni tidak ditemukan');
    }

    return tenant;
  }

  public static async createTenant(data: {
    name: string;
    email: string;
    phone: string;
    passwordPlain?: string;
    emergencyContact?: string;
    idCardNumber?: string;
    roomId?: string;
    leaseStartDate?: Date | string;
    leaseEndDate?: Date | string;
  }) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new Error(`Email "${data.email}" sudah terdaftar dalam sistem`);
    }

    return await prisma.$transaction(async (tx) => {
      if (data.roomId) {
        const room = await tx.room.findUnique({
          where: { id: data.roomId },
          include: {
            tenants: { where: { status: TenantStatus.AKTIF } },
          },
        });

        if (!room) {
          throw new Error('Kamar yang dipilih tidak ditemukan');
        }

        if (room.status === RoomStatus.DALAM_PERBAIKAN) {
          throw new Error('Kamar sedang dalam perbaikan dan tidak dapat ditempati');
        }

        if (room.tenants.length > 0) {
          throw new Error(
            `Kamar ${room.roomNumber} sudah ditempati oleh penghuni aktif (${room.tenants[0].name})`
          );
        }

        await tx.room.update({
          where: { id: data.roomId },
          data: { status: RoomStatus.TERISI },
        });
      }

      const password = data.passwordPlain || 'penghuni123';
      const passwordHash = await bcrypt.hash(password, 10);

      const user = await tx.user.create({
        data: {
          email: data.email,
          name: data.name,
          phone: data.phone,
          passwordHash,
          role: UserRole.TENANT,
        },
      });

      const startDate = data.leaseStartDate ? new Date(data.leaseStartDate) : new Date();
      const endDate = data.leaseEndDate ? new Date(data.leaseEndDate) : null;

      const tenant = await tx.tenant.create({
        data: {
          userId: user.id,
          roomId: data.roomId || null,
          name: data.name,
          email: data.email,
          phone: data.phone,
          emergencyContact: data.emergencyContact || null,
          idCardNumber: data.idCardNumber || null,
          status: TenantStatus.AKTIF,
          leaseStartDate: startDate,
          leaseEndDate: endDate,
        },
      });

      if (data.roomId) {
        await tx.roomOccupancy.create({
          data: {
            tenantId: tenant.id,
            roomId: data.roomId,
            startDate,
            endDate,
            status: OccupancyStatus.AKTIF,
          },
        });
      }

      return tenant;
    });
  }

  public static async updateTenant(
    id: string,
    data: {
      name?: string;
      phone?: string;
      emergencyContact?: string;
      idCardNumber?: string;
      status?: TenantStatus;
      roomId?: string | null;
      leaseStartDate?: Date | string;
      leaseEndDate?: Date | string;
    }
  ) {
    const existing = await prisma.tenant.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!existing) {
      throw new Error('Data penghuni tidak ditemukan');
    }

    return await prisma.$transaction(async (tx) => {
      const nextStatus = (data.status || existing.status) as TenantStatus;
      let nextRoomId: string | null =
        data.roomId !== undefined ? data.roomId || null : existing.roomId;

      // Case 1: Tenant is becoming or remaining NONAKTIF -> always detach room & free occupancy
      if (nextStatus === TenantStatus.NONAKTIF) {
        if (existing.roomId) {
          // Only mark room TERSEDIA if no other active tenant occupies it
          const otherActive = await tx.tenant.count({
            where: {
              roomId: existing.roomId,
              status: TenantStatus.AKTIF,
              id: { not: id },
            },
          });

          if (otherActive === 0) {
            await tx.room.update({
              where: { id: existing.roomId },
              data: { status: RoomStatus.TERSEDIA },
            });
          }

          await tx.roomOccupancy.updateMany({
            where: {
              tenantId: id,
              roomId: existing.roomId,
              status: OccupancyStatus.AKTIF,
            },
            data: {
              status: OccupancyStatus.SELESAI,
              endDate: new Date(),
            },
          });
        }
        nextRoomId = null;
      } else {
        // Case 2: Final status is AKTIF
        const wasActive = existing.status === TenantStatus.AKTIF;
        const roomChanged = nextRoomId !== existing.roomId;

        // Release old room if tenant was active in a different room
        if (wasActive && existing.roomId && roomChanged) {
          await tx.room.update({
            where: { id: existing.roomId },
            data: { status: RoomStatus.TERSEDIA },
          });

          await tx.roomOccupancy.updateMany({
            where: {
              tenantId: id,
              roomId: existing.roomId,
              status: OccupancyStatus.AKTIF,
            },
            data: {
              status: OccupancyStatus.SELESAI,
              endDate: new Date(),
            },
          });
        }

        // Assign target room if newly assigned OR reactivating from NONAKTIF
        const needsRoomAssignment = Boolean(nextRoomId) && (!wasActive || roomChanged);
        if (needsRoomAssignment && nextRoomId) {
          const targetRoom = await tx.room.findUnique({
            where: { id: nextRoomId },
            include: {
              tenants: {
                where: {
                  status: TenantStatus.AKTIF,
                  id: { not: id },
                },
              },
            },
          });

          if (!targetRoom) {
            throw new Error('Kamar yang dipilih tidak ditemukan');
          }

          if (targetRoom.status === RoomStatus.DALAM_PERBAIKAN) {
            throw new Error('Kamar sedang dalam perbaikan dan tidak dapat ditempati');
          }

          if (targetRoom.tenants.length > 0) {
            throw new Error(
              `Kamar ${targetRoom.roomNumber} sudah ditempati oleh ${targetRoom.tenants[0].name}`
            );
          }

          await tx.room.update({
            where: { id: nextRoomId },
            data: { status: RoomStatus.TERISI },
          });

          await tx.roomOccupancy.create({
            data: {
              tenantId: id,
              roomId: nextRoomId,
              startDate: new Date(),
              status: OccupancyStatus.AKTIF,
            },
          });
        }
      }

      const updated = await tx.tenant.update({
        where: { id },
        data: {
          name: data.name,
          phone: data.phone,
          emergencyContact: data.emergencyContact,
          idCardNumber: data.idCardNumber,
          status: nextStatus,
          roomId: nextRoomId,
          leaseStartDate: data.leaseStartDate ? new Date(data.leaseStartDate) : undefined,
          leaseEndDate:
            data.leaseEndDate !== undefined
              ? data.leaseEndDate
                ? new Date(data.leaseEndDate)
                : null
              : undefined,
        },
        include: {
          room: true,
        },
      });

      if (data.name || data.phone) {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            name: data.name,
            phone: data.phone,
          },
        });
      }

      return updated;
    });
  }
}
