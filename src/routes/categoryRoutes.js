// ============================================================
// categoryRoutes.js -> daftar endpoint /api/categories
// Urutan: validator dulu, baru controller
// ============================================================

import { Router } from 'express';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { validateId, validateCategory } from '../middlewares/validator.js';

const router = Router();

router.get('/', getAllCategories);
router.get('/:id', validateId, getCategoryById);
router.post('/', validateCategory, createCategory);
router.put('/:id', validateId, validateCategory, updateCategory);
router.patch('/:id', validateId, validateCategory, updateCategory);
router.delete('/:id', validateId, deleteCategory);

export default router;
