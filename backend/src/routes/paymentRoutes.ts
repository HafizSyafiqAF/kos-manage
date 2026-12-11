import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadReceipt } from '../middleware/upload.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);

// Tenant uploads proof
router.post(
  '/upload',
  authorizeRoles(UserRole.TENANT),
  uploadReceipt.single('receipt'),
  PaymentController.uploadProof
);

// Secure access to receipt image / pdf
router.get('/receipt/:paymentId', PaymentController.getReceiptFile);

// Admin payment verification & queue
router.get('/pending', authorizeRoles(UserRole.ADMIN), PaymentController.getPending);
router.get('/', authorizeRoles(UserRole.ADMIN), PaymentController.getAll);
router.post('/:paymentId/verify', authorizeRoles(UserRole.ADMIN), PaymentController.verify);
router.post('/retry-whatsapp/:logId', authorizeRoles(UserRole.ADMIN), PaymentController.retryWhatsApp);

export default router;
