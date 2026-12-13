// ============================================================
// errorHandler.js -> middleware error GLOBAL
// Semua error yang dilempar lewat next(error) di controller
// akan berakhir di sini dan diubah jadi response JSON yang rapi.
// ============================================================

import { Prisma } from '@prisma/client';
import { AppError, errorResponse } from '../utils/response.js';

// Middleware untuk route yang tidak ada (404)
export const notFoundHandler = (req, res) =>
  errorResponse(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`);

// Middleware error handler. Ciri khasnya: punya 4 parameter (err, req, res, next)
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // 1. Error yang kita buat sendiri (AppError) -> pakai status code-nya
  if (err instanceof AppError) {
    return errorResponse(res, err.statusCode, err.message, err.errors);
  }

  // 2. Error dari Prisma yang punya kode khusus
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2025': // data yang mau di-update/delete tidak ada
        return errorResponse(res, 404, 'Data tidak ditemukan');
      case 'P2002': // melanggar @unique
        return errorResponse(res, 400, `Data dengan ${err.meta?.target} tersebut sudah ada`);
      case 'P2003': // melanggar foreign key
        return errorResponse(res, 400, 'Data masih berelasi dengan data lain / relasi tidak valid');
      default:
        break;
    }
  }

  // 3. Body request bukan JSON yang valid (dari express.json())
  if (err.type === 'entity.parse.failed') {
    return errorResponse(res, 400, 'Format JSON tidak valid');
  }

  // 4. Error lain yang tidak terduga -> 500
  console.error(err);
  return errorResponse(res, 500, 'Terjadi kesalahan pada server');
};
