import { Router, Request, Response, NextFunction } from 'express';
import { RoomController } from '../controllers/roomController.js';
import { authenticate, authorizeRoles, optionalAuthenticate } from '../middleware/auth.js';
import { uploadRoomPhotos } from '../middleware/upload.js';
import { UserRole } from '../types/index.js';
import { errorResponse } from '../utils/response.js';

const router = Router();

const handleRoomPhotoUpload = (req: Request, res: Response, next: NextFunction) => {
  const uploader = uploadRoomPhotos.fields([
    { name: 'mainPhoto', maxCount: 1 },
    { name: 'galleryPhotos', maxCount: 5 },
  ]);

  uploader(req, res, (err: any) => {
    if (err) {
      return errorResponse(res, err.message || 'Gagal mengunggah foto kamar', 400);
    }
    next();
  });
};

// Public / Prospective Tenant can view room catalog (Calon Penyewa)
router.get('/', optionalAuthenticate, RoomController.getAll);
router.get('/:id', optionalAuthenticate, RoomController.getById);

// Admin-only mutations (supports both JSON and multipart/form-data with photos)
router.post(
  '/',
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  handleRoomPhotoUpload,
  RoomController.create
);
router.put(
  '/:id',
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  handleRoomPhotoUpload,
  RoomController.update
);
router.delete('/:id', authenticate, authorizeRoles(UserRole.ADMIN), RoomController.delete);

export default router;
