import fs from 'fs';
import path from 'path';
import { prisma } from '../prisma.js';
import { config } from '../config/index.js';
import { RoomStatus, TenantStatus } from '../types/index.js';

export interface RoomGalleryItem {
  url: string;
  label: string;
  caption?: string;
}

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
} as const;

const ROOMS_UPLOAD_DIR = path.resolve(path.join(config.uploadDir, 'rooms'));

export function parseRoomGallery(galleryUrls?: string | null): RoomGalleryItem[] {
  if (!galleryUrls) return [];
  try {
    const parsed = JSON.parse(galleryUrls);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
      .map((item) => ({
        url: String(item.url).trim(),
        label: String(item.label || 'Detail Kamar').trim(),
        caption: item.caption ? String(item.caption).trim() : undefined,
      }));
  } catch {
    return [];
  }
}

export function attachRoomGallery<T extends { galleryUrls?: string | null }>(
  room: T
): T & { gallery: RoomGalleryItem[] } {
  return {
    ...room,
    gallery: parseRoomGallery(room.galleryUrls),
  };
}

function safeDeleteLocalRoomUpload(url?: string | null) {
  if (!url || !url.startsWith('/uploads/rooms/')) return;
  const filename = path.basename(url);
  const fullPath = path.resolve(ROOMS_UPLOAD_DIR, filename);
  if (!fullPath.startsWith(ROOMS_UPLOAD_DIR)) return;
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

export class RoomService {
  public static async getAllRooms(filter?: {
    search?: string;
    status?: string;
    type?: string;
    sortBy?: 'price_asc' | 'price_desc' | 'room_asc';
    page?: number;
    limit?: number;
  }) {
    const page = filter?.page || 1;
    const limit = filter?.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filter?.search) {
      where.OR = [
        { roomNumber: { contains: filter.search } },
        { type: { contains: filter.search } },
        { facilities: { contains: filter.search } },
        { floor: { contains: filter.search } },
      ];
    }

    if (filter?.status && filter.status !== 'ALL') {
      const normalizedStatus = filter.status.toUpperCase();
      if (normalizedStatus === 'TERSEDIA') {
        where.status = RoomStatus.TERSEDIA;
      } else if (normalizedStatus === 'TERISI') {
        where.status = RoomStatus.TERISI;
      } else if (normalizedStatus === 'PERBAIKAN' || normalizedStatus === 'DALAM_PERBAIKAN') {
        where.status = RoomStatus.DALAM_PERBAIKAN;
      } else {
        where.status = filter.status;
      }
    }

    if (filter?.type && filter.type !== 'ALL') {
      where.type = filter.type;
    }

    let orderBy: any = { roomNumber: 'asc' };
    if (filter?.sortBy === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (filter?.sortBy === 'price_desc') {
      orderBy = { price: 'desc' };
    }

    const [items, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          tenants: {
            where: { status: TenantStatus.AKTIF },
            select: { id: true, name: true, phone: true, leaseStartDate: true },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.room.count({ where }),
    ]);

    return {
      items: items.map(attachRoomGallery),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  public static async getRoomById(id: string) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        tenants: {
          include: { user: { select: SAFE_USER_SELECT } },
        },
        occupancies: {
          orderBy: { startDate: 'desc' },
          take: 5,
        },
        damageReports: {
          orderBy: { reportedAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!room) {
      throw new Error('Kamar tidak ditemukan');
    }

    return attachRoomGallery(room);
  }

  public static async createRoom(data: {
    roomNumber: string;
    type: string;
    floor?: string | null;
    size?: string | null;
    price: number;
    facilities: string;
    photoUrl?: string | null;
    gallery?: RoomGalleryItem[];
    description?: string | null;
    notes?: string | null;
  }) {
    if (!Number.isFinite(data.price) || data.price <= 0) {
      throw new Error('Harga sewa kamar harus berupa angka lebih dari 0');
    }

    const existing = await prisma.room.findUnique({
      where: { roomNumber: data.roomNumber },
    });

    if (existing) {
      throw new Error(`Kamar dengan nomor "${data.roomNumber}" sudah ada`);
    }

    const created = await prisma.room.create({
      data: {
        roomNumber: data.roomNumber,
        type: data.type,
        floor: data.floor || null,
        size: data.size || null,
        price: data.price,
        facilities: data.facilities,
        photoUrl: data.photoUrl || null,
        galleryUrls:
          data.gallery && data.gallery.length > 0 ? JSON.stringify(data.gallery) : null,
        description: data.description || null,
        notes: data.notes || null,
        status: RoomStatus.TERSEDIA,
      },
    });

    return attachRoomGallery(created);
  }

  public static async updateRoom(
    id: string,
    data: {
      roomNumber?: string;
      type?: string;
      floor?: string | null;
      size?: string | null;
      price?: number;
      status?: RoomStatus;
      facilities?: string;
      photoUrl?: string | null;
      gallery?: RoomGalleryItem[];
      description?: string | null;
      notes?: string | null;
    }
  ) {
    if (data.price !== undefined && (!Number.isFinite(data.price) || data.price <= 0)) {
      throw new Error('Harga sewa kamar harus berupa angka lebih dari 0');
    }

    const existing = await prisma.room.findUnique({
      where: { id },
      include: {
        tenants: {
          where: { status: TenantStatus.AKTIF },
        },
      },
    });

    if (!existing) {
      throw new Error('Kamar tidak ditemukan');
    }

    if (data.roomNumber && data.roomNumber !== existing.roomNumber) {
      const duplicate = await prisma.room.findUnique({
        where: { roomNumber: data.roomNumber },
      });
      if (duplicate) {
        throw new Error(`Nomor kamar "${data.roomNumber}" sudah digunakan`);
      }
    }

    const hasActiveTenant = existing.tenants.length > 0;

    if (data.status === RoomStatus.TERSEDIA && hasActiveTenant) {
      throw new Error(
        'Kamar tidak dapat diubah menjadi Tersedia karena masih memiliki penghuni aktif'
      );
    }

    if (data.status === RoomStatus.DALAM_PERBAIKAN && hasActiveTenant) {
      throw new Error(
        'Kamar masih ditempati penghuni aktif. Pindahkan atau nonaktifkan penghuni terlebih dahulu sebelum mengubah status ke Dalam Perbaikan.'
      );
    }

    if (data.status === RoomStatus.TERISI && !hasActiveTenant) {
      throw new Error(
        'Status kamar Terisi diatur otomatis saat penghuni aktif dialokasikan ke kamar ini.'
      );
    }

    const oldPhotoUrl = existing.photoUrl;
    const oldGallery = parseRoomGallery(existing.galleryUrls);

    const updatePayload: any = {
      roomNumber: data.roomNumber,
      type: data.type,
      floor: data.floor,
      size: data.size,
      price: data.price,
      status: data.status,
      facilities: data.facilities,
      description: data.description,
      notes: data.notes,
    };

    if (data.photoUrl !== undefined) {
      updatePayload.photoUrl = data.photoUrl;
    }

    if (data.gallery !== undefined) {
      updatePayload.galleryUrls =
        data.gallery.length > 0 ? JSON.stringify(data.gallery) : null;
    }

    const updated = await prisma.room.update({
      where: { id },
      data: updatePayload,
    });

    // Clean up local uploaded files that were removed or replaced
    if (data.photoUrl !== undefined && oldPhotoUrl && oldPhotoUrl !== data.photoUrl) {
      safeDeleteLocalRoomUpload(oldPhotoUrl);
    }

    if (data.gallery !== undefined) {
      const keptUrls = new Set(data.gallery.map((g) => g.url));
      for (const oldItem of oldGallery) {
        if (!keptUrls.has(oldItem.url)) {
          safeDeleteLocalRoomUpload(oldItem.url);
        }
      }
    }

    return attachRoomGallery(updated);
  }

  public static async deleteRoom(id: string) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        tenants: { where: { status: TenantStatus.AKTIF } },
        invoices: { select: { id: true }, take: 1 },
      },
    });

    if (!room) {
      throw new Error('Kamar tidak ditemukan');
    }

    if (room.tenants.length > 0) {
      throw new Error(
        'Kamar yang sedang ditempati oleh penghuni aktif tidak dapat dihapus'
      );
    }

    if (room.invoices.length > 0) {
      throw new Error(
        'Kamar tidak dapat dihapus karena masih memiliki riwayat tagihan sewa. Ubah status atau arsipkan kamar.'
      );
    }

    const oldGallery = parseRoomGallery(room.galleryUrls);
    const deleted = await prisma.room.delete({
      where: { id },
    });

    safeDeleteLocalRoomUpload(room.photoUrl);
    for (const item of oldGallery) {
      safeDeleteLocalRoomUpload(item.url);
    }

    return deleted;
  }
}
