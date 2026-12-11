import { Router } from 'express';
import authRoutes from './authRoutes.js';
import roomRoutes from './roomRoutes.js';
import tenantRoutes from './tenantRoutes.js';
import invoiceRoutes from './invoiceRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import damageRoutes from './damageRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import reportRoutes from './reportRoutes.js';
import schedulerRoutes from './schedulerRoutes.js';
import bookingRoutes from './bookingRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);
router.use('/bookings', bookingRoutes);
router.use('/tenants', tenantRoutes);
router.use('/leases', tenantRoutes); // SI-KOS alias for lease / tenant management
router.use('/invoices', invoiceRoutes);
router.use('/payments', paymentRoutes);
router.use('/damage-reports', damageRoutes);
router.use('/tickets', damageRoutes); // SI-KOS alias for maintenance tickets
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/scheduler', schedulerRoutes);

export default router;
