import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getMyBookings,
} from '../controllers/bookingController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createBookingSchema } from '../utils/validators.js';

const router = Router();

router.use(requireAuth);
router.get('/me', getMyBookings);
router.post('/', validateBody(createBookingSchema), createBooking);
router.patch('/:id/cancel', cancelBooking);

export default router;
