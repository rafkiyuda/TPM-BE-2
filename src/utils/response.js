// ============================================================
// response.js -> format response JSON yang seragam
// Semua response sukses: { success: true, message, data }
// Semua response error : { success: false, message, errors? }
// ============================================================

// Response sukses (200 OK / 201 Created)
export const successResponse = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, message, data });

// Response error (400, 404, 500, dst)
export const errorResponse = (res, statusCode, message, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

// Class error buatan sendiri supaya bisa "throw" error lengkap dengan status code-nya.
// Contoh: throw new AppError(404, 'Data tidak ditemukan')
export class AppError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
