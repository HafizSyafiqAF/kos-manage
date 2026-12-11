import { Router } from 'express';
import { SchedulerController } from '../controllers/schedulerController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles(UserRole.ADMIN));

router.post('/run-now', SchedulerController.runNow);
router.get('/logs', SchedulerController.getLogs);

export default router;
