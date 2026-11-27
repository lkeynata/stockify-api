import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductStatistics
} from '../controllers/productController.js';

const router = Router();

router.route('/')
  .post(createProduct)
  .get(getProducts);

router.get('/stats/summary', getProductStatistics);

router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

export default router;
