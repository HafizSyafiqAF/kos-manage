import { Router } from 'express';
import { DamageController } from '../controllers/damageController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadDamagePhoto } from '../middleware/upload.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);

// Tenant creates report
router.post(
  '/',
  authorizeRoles(UserRole.TENANT),
  uploadDamagePhoto.single('photo'),
  DamageController.create
);

// All authenticated users can view reports (scoped inside controller)
router.get('/', DamageController.getAll);

// Admin updates report status
router.put('/:id/status', authorizeRoles(UserRole.ADMIN), DamageController.updateStatus);

export default router;
