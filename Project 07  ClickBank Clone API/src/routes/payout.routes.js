import { Router } from 'express';
import {
  requestPayout,
  getMyPayouts,
  getPendingPayouts,
  processPayout
} from '../controllers/payout.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validatePayoutRequest, validatePayoutProcess } from '../validators/payout.validator.js';

const router = Router();

// Affiliate routes
router.post('/', protect, restrictTo('affiliate'), validatePayoutRequest, requestPayout);
router.get('/my', protect, restrictTo('affiliate'), getMyPayouts);

// Admin routes
router.get('/pending', protect, restrictTo('admin'), getPendingPayouts);
router.post('/:id/process', protect, restrictTo('admin'), validatePayoutProcess, processPayout);

export default router;