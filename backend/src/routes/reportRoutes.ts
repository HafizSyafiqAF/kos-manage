import { Router } from 'express';
import { ReportController } from '../controllers/reportController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles(UserRole.ADMIN));

router.get('/dashboard', ReportController.getDashboardStats);
router.get('/revenue', ReportController.getRevenueReport);
router.get('/revenue/export-csv', ReportController.exportCsv);

export default router;
