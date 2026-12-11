import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { Request } from 'express';
import { config } from '../config/index.js';

const receiptsDir = path.join(config.uploadDir, 'receipts');
const damageDir = path.join(config.uploadDir, 'damage');
const roomsDir = path.join(config.uploadDir, 'rooms');

// Ensure directories exist
fs.mkdirSync(receiptsDir, { recursive: true });
fs.mkdirSync(damageDir, { recursive: true });
fs.mkdirSync(roomsDir, { recursive: true });

const allowedReceiptMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'];
const allowedDamagePhotoMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

function fileFilter(allowedMimeTypes: string[]) {
  return (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Format file tidak didukung (${file.mimetype}). Hanya format ${allowedMimeTypes
            .map((t) => t.split('/')[1].toUpperCase())
            .join(', ')} yang diperbolehkan.`
        )
      );
    }
  };
}

const receiptStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, receiptsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `receipt-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

const damageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, damageDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `damage-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

const roomStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, roomsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeName = `room-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

export const uploadReceipt = multer({
  storage: receiptStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: fileFilter(allowedReceiptMimeTypes),
});

export const uploadDamagePhoto = multer({
  storage: damageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: fileFilter(allowedDamagePhotoMimeTypes),
});

export const uploadRoomPhotos = multer({
  storage: roomStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 }, // up to 1 main + 5 detail photos, 5 MB each
  fileFilter: fileFilter(allowedDamagePhotoMimeTypes),
});
