// ============================================================
// serviceRoutes.js -> daftar endpoint /api/services
// ============================================================

import { Router } from 'express';
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import { validateId, validateService } from '../middlewares/validator.js';

const router = Router();

router.get('/', getAllServices);
router.get('/:id', validateId, getServiceById);
router.post('/', validateService, createService);
router.put('/:id', validateId, validateService, updateService);
router.patch('/:id', validateId, validateService, updateService);
router.delete('/:id', validateId, deleteService);

export default router;
