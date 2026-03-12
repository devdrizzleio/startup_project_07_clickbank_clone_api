import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProduct,
  getMyProducts,
  updateProduct
} from '../controllers/product.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateProduct, validateProductUpdate } from '../validators/product.validator.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.get('/my/products', protect, restrictTo('vendor'), getMyProducts);
router.post('/', protect, restrictTo('vendor'), validateProduct, createProduct);
router.patch('/:id', protect, restrictTo('vendor'), validateProductUpdate, updateProduct);

export default router;