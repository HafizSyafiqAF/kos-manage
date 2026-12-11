import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.post('/login', AuthController.login);
router.post('/register', AuthController.register);
router.get('/me', authenticate, AuthController.getMe);
router.put(
  '/profile',
  authenticate,
  authorizeRoles(UserRole.TENANT),
  AuthController.updateProfile
);
router.put(
  '/password',
  authenticate,
  authorizeRoles(UserRole.TENANT),
  AuthController.changePassword
);

export default router;
