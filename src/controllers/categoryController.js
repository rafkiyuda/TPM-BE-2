// ============================================================
// categoryController.js -> logika CRUD untuk kategori servis
// Setiap fungsi dibungkus try...catch. Kalau ada error,
// dilempar ke middleware error global lewat next(error).
// ============================================================

import prisma from '../utils/prismaClient.js';
import { successResponse, AppError } from '../utils/response.js';

// Ambil hanya field yang boleh diisi dari body (biar user tidak bisa kirim id, dll)
const pickCategoryData = ({ name, description, basePrice }) => {
  const data = {};
  if (name !== undefined) data.name = name.trim();
  if (description !== undefined) data.description = description;
  if (basePrice !== undefined) data.basePrice = Number(basePrice);
  return data;
};

// GET /api/categories -> semua kategori + jumlah antrian di tiap kategori
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
      include: { _count: { select: { services: true } } }, // hitung relasi
    });
    return successResponse(res, 200, 'Berhasil mengambil data kategori', categories);
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/:id -> detail kategori + daftar antriannya (relasi 1:N)
export const getCategoryById = async (req, res, next) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      include: { services: true },
    });
    if (!category) throw new AppError(404, 'Kategori tidak ditemukan');

    return successResponse(res, 200, 'Berhasil mengambil detail kategori', category);
  } catch (error) {
    next(error);
  }
};

// POST /api/categories -> tambah kategori baru
export const createCategory = async (req, res, next) => {
  try {
    const category = await prisma.category.create({ data: pickCategoryData(req.body) });
    return successResponse(res, 201, 'Kategori berhasil ditambahkan', category);
  } catch (error) {
    next(error);
  }
};

// PUT / PATCH /api/categories/:id -> ubah kategori
export const updateCategory = async (req, res, next) => {
  try {
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: pickCategoryData(req.body),
    });
    return successResponse(res, 200, 'Kategori berhasil diperbarui', category);
  } catch (error) {
    next(error); // kalau id tidak ada, Prisma lempar P2025 -> 404
  }
};

// DELETE /api/categories/:id -> hapus kategori
// Gagal (400) kalau kategori masih dipakai oleh antrian (foreign key)
export const deleteCategory = async (req, res, next) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    return res.status(204).send(); // 204 No Content: sukses tanpa body
  } catch (error) {
    next(error);
  }
};
