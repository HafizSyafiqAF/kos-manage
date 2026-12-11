import fs from 'fs';
import { Request, Response } from 'express';
import { RoomGalleryItem, RoomService } from '../services/roomService.js';
import { errorResponse, successResponse } from '../utils/response.js';

function pickPublicRoomFields(room: any) {
  return {
    id: room.id,
    roomNumber: room.roomNumber,
    type: room.type,
    floor: room.floor,
    size: room.size,
    price: room.price,
    status: room.status,
    facilities: room.facilities,
    photoUrl: room.photoUrl,
    gallery: room.gallery || [],
    description: room.description,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
  };
}

function cleanupUploadedFiles(req: Request) {
  const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
  if (!filesMap) return;
  for (const list of Object.values(filesMap)) {
    for (const file of list) {
      if (file.path && fs.existsSync(file.path)) {
        fs.unlink(file.path, () => {});
      }
    }
  }
}

function parseJsonArray<T>(raw: any): T[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function extractUploadedGallery(req: Request): {
  uploadedMainPhotoUrl?: string;
  uploadedGalleryItems: RoomGalleryItem[];
} {
  const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
  const mainFile = filesMap?.mainPhoto?.[0];
  const galleryFiles = filesMap?.galleryPhotos || [];

  const labels = parseJsonArray<string>(req.body.newGalleryLabels);
  const uploadedGalleryItems: RoomGalleryItem[] = galleryFiles.map((file, idx) => ({
    url: `/uploads/rooms/${file.filename}`,
    label: (labels[idx] && String(labels[idx]).trim()) || `Detail Kamar ${idx + 1}`,
  }));

  return {
    uploadedMainPhotoUrl: mainFile ? `/uploads/rooms/${mainFile.filename}` : undefined,
    uploadedGalleryItems,
  };
}

export class RoomController {
  public static async getAll(req: Request, res: Response) {
    try {
      const { search, status, type, sortBy, page, limit } = req.query;
      const data = await RoomService.getAllRooms({
        search: search as string,
        status: status as string,
        type: type as string,
        sortBy: sortBy as any,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });
      const isAdmin = (req as any).user?.role === 'ADMIN';

      const sanitizedItems = data.items.map((room: any) =>
        isAdmin ? room : pickPublicRoomFields(room)
      );

      return successResponse(
        res,
        { ...data, items: sanitizedItems },
        'Data kamar berhasil dimuat'
      );
    } catch (err: any) {
      return errorResponse(res, err.message, 500);
    }
  }

  public static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const room = await RoomService.getRoomById(id);
      const isAdmin = (req as any).user?.role === 'ADMIN';

      if (!isAdmin) {
        return successResponse(
          res,
          pickPublicRoomFields(room),
          'Detail kamar berhasil dimuat'
        );
      }

      return successResponse(res, room, 'Detail kamar berhasil dimuat');
    } catch (err: any) {
      return errorResponse(res, err.message, 404);
    }
  }

  public static async create(req: Request, res: Response) {
    try {
      const { roomNumber, type, floor, size, price, facilities, description, notes } = req.body;
      if (!roomNumber || !type || price === undefined || price === '' || !facilities) {
        cleanupUploadedFiles(req);
        return errorResponse(
          res,
          'Nomor kamar, tipe, harga, dan fasilitas wajib diisi',
          400
        );
      }

      const parsedPrice = Number(price);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        cleanupUploadedFiles(req);
        return errorResponse(res, 'Harga sewa kamar harus berupa angka lebih dari 0', 400);
      }

      const { uploadedMainPhotoUrl, uploadedGalleryItems } = extractUploadedGallery(req);
      const existingGallery = parseJsonArray<RoomGalleryItem>(req.body.existingGallery);
      const mergedGallery = [...existingGallery, ...uploadedGalleryItems].slice(0, 5);

      const room = await RoomService.createRoom({
        roomNumber: String(roomNumber).trim(),
        type: String(type).trim(),
        floor: floor ? String(floor).trim() : null,
        size: size ? String(size).trim() : null,
        price: parsedPrice,
        facilities: String(facilities).trim(),
        photoUrl: uploadedMainPhotoUrl || (req.body.photoUrl ? String(req.body.photoUrl).trim() : null),
        gallery: mergedGallery,
        description: description ? String(description).trim() : null,
        notes: notes ? String(notes).trim() : null,
      });
      return successResponse(res, room, 'Kamar baru berhasil ditambahkan', 201);
    } catch (err: any) {
      cleanupUploadedFiles(req);
      return errorResponse(res, err.message, 400);
    }
  }

  public static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const {
        roomNumber,
        type,
        floor,
        size,
        price,
        status,
        facilities,
        description,
        notes,
        removeMainPhoto,
      } = req.body;

      let parsedPrice: number | undefined;
      if (price !== undefined && price !== '') {
        parsedPrice = Number(price);
        if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
          cleanupUploadedFiles(req);
          return errorResponse(res, 'Harga sewa kamar harus berupa angka lebih dari 0', 400);
        }
      }

      const { uploadedMainPhotoUrl, uploadedGalleryItems } = extractUploadedGallery(req);

      let nextPhotoUrl: string | null | undefined = undefined;
      if (uploadedMainPhotoUrl) {
        nextPhotoUrl = uploadedMainPhotoUrl;
      } else if (removeMainPhoto === 'true' || removeMainPhoto === true) {
        nextPhotoUrl = null;
      }

      let nextGallery: RoomGalleryItem[] | undefined = undefined;
      if (req.body.existingGallery !== undefined || uploadedGalleryItems.length > 0) {
        const keptGallery = parseJsonArray<RoomGalleryItem>(req.body.existingGallery);
        nextGallery = [...keptGallery, ...uploadedGalleryItems].slice(0, 5);
      }

      const updated = await RoomService.updateRoom(id, {
        roomNumber: roomNumber ? String(roomNumber).trim() : undefined,
        type: type ? String(type).trim() : undefined,
        floor: floor !== undefined ? (String(floor).trim() || null) : undefined,
        size: size !== undefined ? (String(size).trim() || null) : undefined,
        price: parsedPrice,
        status,
        facilities: facilities ? String(facilities).trim() : undefined,
        photoUrl: nextPhotoUrl,
        gallery: nextGallery,
        description: description !== undefined ? (String(description).trim() || null) : undefined,
        notes: notes !== undefined ? (String(notes).trim() || null) : undefined,
      });
      return successResponse(res, updated, 'Data kamar berhasil diperbarui');
    } catch (err: any) {
      cleanupUploadedFiles(req);
      return errorResponse(res, err.message, 400);
    }
  }

  public static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await RoomService.deleteRoom(id);
      return successResponse(res, null, 'Kamar berhasil dihapus');
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  }
}
