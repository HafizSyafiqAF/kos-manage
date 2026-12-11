import { Router } from 'express';
import { InvoiceController } from '../controllers/invoiceController.js';
import { PaymentController } from '../controllers/paymentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadReceipt } from '../middleware/upload.js';
import { UserRole } from '../types/index.js';

const router = Router();

router.use(authenticate);

// SI-KOS & standard invoice retrieval
router.get('/', InvoiceController.getAll);
router.get('/my-invoice', InvoiceController.getAll);
router.get('/my-invoices', InvoiceController.getAll);
router.get('/:id', InvoiceController.getById);

// SI-KOS payment submission: POST /api/invoices/:id/pay
router.post(
  '/:id/pay',
  authorizeRoles(UserRole.TENANT),
  uploadReceipt.single('receipt'),
  PaymentController.uploadProof
);

// SI-KOS payment verification: PUT /api/invoices/:id/verify
router.put(
  '/:id/verify',
  authorizeRoles(UserRole.ADMIN),
  PaymentController.verify
);

// Admin-only creation and update
router.post('/', authorizeRoles(UserRole.ADMIN), InvoiceController.create);
router.put('/:id', authorizeRoles(UserRole.ADMIN), InvoiceController.update);

export default router;
