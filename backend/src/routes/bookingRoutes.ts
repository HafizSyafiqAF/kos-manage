import { Router } from 'express';
import { BookingController } from '../controllers/bookingController.js';
import {
  authenticate,
  authorizeRoles,
  optionalAuthenticate,
} from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

const router = Router();

// Public or logged-in Tenant can submit a rental / room-move request
router.post('/', optionalAuthenticate, BookingController.create);

// Authenticated Admin (all) or Tenant (own only) can list booking requests
router.get('/', authenticate, BookingController.list);

// Tenant cancels their own pending booking request
router.post(
  '/:id/cancel',
  authenticate,
  authorizeRoles(UserRole.TENANT),
  BookingController.cancel
);

// Admin approves or rejects a booking request
router.post(
  '/:id/review',
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  BookingController.review
);

export default router;
