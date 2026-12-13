// ============================================================
// app.js -> menyusun aplikasi Express (middleware + routes)
// Dipisah dari server.js supaya app bisa dipakai ulang (misal untuk testing)
// ============================================================

import express from 'express';
import cors from 'cors';
import config from './src/config/app.config.js';
import routes from './src/routes/index.js';
import { errorHandler, notFoundHandler } from './src/middlewares/errorHandler.js';

const app = express();

// 1. CORS -> izinkan frontend (misal Live Server di port 5500) memanggil API ini
app.use(cors({ origin: config.corsOrigin === '*' ? '*' : config.corsOrigin.split(',') }));

// 2. Baca body request berformat JSON
app.use(express.json());

// 3. Sajikan frontend Week 1 dari folder "public" (buka http://localhost:3000)
app.use(express.static('public'));

// 4. Semua endpoint REST API ada di bawah /api
app.use('/api', routes);

// 5. Route yang tidak dikenal -> 404
app.use(notFoundHandler);

// 6. Middleware error global (HARUS paling akhir)
app.use(errorHandler);

export default app;
