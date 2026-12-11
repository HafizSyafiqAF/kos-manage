import { Router } from 'express';
import { TenantController } from '../controllers/tenantController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);

// Admin can see all, tenant can see self via id check
router.get('/', authorizeRoles(UserRole.ADMIN), TenantController.getAll);
router.get('/:id', TenantController.getById);

// Admin only mutations
router.post('/', authorizeRoles(UserRole.ADMIN), TenantController.create);
router.put('/:id', authorizeRoles(UserRole.ADMIN), TenantController.update);

export default router;
