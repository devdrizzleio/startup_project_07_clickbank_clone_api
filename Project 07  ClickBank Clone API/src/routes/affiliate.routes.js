import { Router } from 'express';
import {
  getAffiliateProfile,
  getAffiliateSales,
  generateTrackingLink,
  getTierInfo
} from '../controllers/affiliate.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateTrackingLink } from '../validators/affiliate.validator.js';

const router = Router();

router.use(protect, restrictTo('affiliate'));

router.get('/profile', getAffiliateProfile);
router.get('/sales', getAffiliateSales);
router.get('/tiers', getTierInfo);
router.post('/tracking-link', validateTrackingLink, generateTrackingLink);

export default router;