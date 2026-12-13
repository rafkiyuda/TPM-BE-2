// ============================================================
// validator.js -> middleware validasi input SEBELUM masuk controller
// Kalau input salah -> langsung balas 400 Bad Request.
// Kalau benar -> lanjut ke controller dengan next().
// ============================================================

import { errorResponse } from '../utils/response.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Cek parameter :id harus angka bulat positif
export const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return errorResponse(res, 400, 'ID harus berupa angka bulat positif');
  }
  req.params.id = id; // simpan versi number supaya controller tinggal pakai
  next();
};

// Validasi body untuk antrian servis.
// isPartial = true dipakai untuk PATCH (field boleh tidak dikirim semua)
const checkService = (body, isPartial) => {
  const errors = {};
  const { ownerName, email, plate, cost, categoryId } = body;
  const has = (value) => value !== undefined;

  if (!isPartial || has(ownerName)) {
    if (typeof ownerName !== 'string' || ownerName.trim().length < 3) {
      errors.ownerName = 'Nama pemilik wajib diisi, minimal 3 karakter';
    }
  }
  if (!isPartial || has(email)) {
    if (typeof email !== 'string' || !emailPattern.test(email)) {
      errors.email = 'Format email tidak valid';
    }
  }
  if (!isPartial || has(plate)) {
    if (typeof plate !== 'string' || !plate.trim()) {
      errors.plate = 'Plat nomor wajib diisi';
    }
  }
  if (!isPartial || has(cost)) {
    if (!Number.isInteger(Number(cost)) || Number(cost) <= 0) {
      errors.cost = 'Biaya harus berupa angka bulat lebih dari 0';
    }
  }
  if (!isPartial || has(categoryId)) {
    if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
      errors.categoryId = 'categoryId wajib diisi dengan ID kategori yang valid';
    }
  }
  return errors;
};

// Validasi body untuk kategori
const checkCategory = (body, isPartial) => {
  const errors = {};
  const { name, basePrice } = body;

  if (!isPartial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      errors.name = 'Nama kategori wajib diisi';
    }
  }
  if (basePrice !== undefined && (!Number.isInteger(Number(basePrice)) || Number(basePrice) < 0)) {
    errors.basePrice = 'basePrice harus angka bulat >= 0';
  }
  return errors;
};

// "Pabrik" middleware: menerima fungsi cek, lalu mengembalikan middleware Express
const makeValidator = (checkFn) => (req, res, next) => {
  const body = req.body || {};
  const isPartial = req.method === 'PATCH';

  if (isPartial && Object.keys(body).length === 0) {
    return errorResponse(res, 400, 'Body request tidak boleh kosong');
  }

  const errors = checkFn(body, isPartial);
  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Input tidak valid', errors);
  }
  next();
};

export const validateService = makeValidator(checkService);
export const validateCategory = makeValidator(checkCategory);
