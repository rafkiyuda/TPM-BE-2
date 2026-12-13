// ============================================================
// routes/index.js -> menggabungkan semua router di bawah /api
// ============================================================

import { Router } from 'express';
import categoryRoutes from './categoryRoutes.js';
import serviceRoutes from './serviceRoutes.js';

const router = Router();

// Cek server hidup: GET /api/health
router.get('/health', (req, res) => res.json({ success: true, message: 'Server BengkelKu berjalan' }));

router.use('/categories', categoryRoutes);
router.use('/services', serviceRoutes);

export default router;
