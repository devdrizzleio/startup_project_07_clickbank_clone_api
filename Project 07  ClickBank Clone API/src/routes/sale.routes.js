import { Router } from 'express';
import {
  recordSale,
  updateSaleStatus,
  getVendorSales
} from '../controllers/sale.controller.js';
import { protect, restrictTo, optionalAuth } from '../middleware/auth.middleware.js';
import { validateSale, validateSaleStatus } from '../validators/sale.validator.js';

const router = Router();

// Public endpoint for recording sales (used by tracking pixel)
router.post('/record', optionalAuth, validateSale, recordSale);

// Vendor endpoints
router.get('/vendor', protect, restrictTo('vendor'), getVendorSales);
router.patch('/:id/status', protect, restrictTo('vendor'), validateSaleStatus, updateSaleStatus);

export default router;