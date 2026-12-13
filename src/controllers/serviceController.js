// ============================================================
// serviceController.js -> logika CRUD untuk antrian servis motor
// (setara "itemController" pada struktur folder contoh)
// ============================================================

import prisma from '../utils/prismaClient.js';
import { successResponse, AppError } from '../utils/response.js';

// Relasi yang ikut diambil: hanya id & name dari kategori (pakai select)
const includeCategory = { category: { select: { id: true, name: true } } };

// Ambil field yang boleh diisi dari body, sekalian rapikan formatnya
const pickServiceData = ({ ownerName, email, plate, cost, categoryId }) => {
  const data = {};
  if (ownerName !== undefined) data.ownerName = ownerName.trim();
  if (email !== undefined) data.email = email.trim();
  if (plate !== undefined) data.plate = plate.trim().toUpperCase();
  if (cost !== undefined) data.cost = Number(cost);
  if (categoryId !== undefined) data.categoryId = Number(categoryId);
  return data;
};

// Pastikan kategori yang dipilih memang ada, supaya errornya jelas (404)
const ensureCategoryExists = async (categoryId) => {
  if (categoryId === undefined) return;
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new AppError(404, `Kategori dengan id ${categoryId} tidak ditemukan`);
};

// GET /api/services -> semua antrian + kategorinya
// Bisa difilter: /api/services?search=budi&categoryId=2
export const getAllServices = async (req, res, next) => {
  try {
    const { search, categoryId } = req.query;
    const where = {};

    if (search) {
      where.OR = [{ ownerName: { contains: search } }, { plate: { contains: search } }];
    }
    if (categoryId) where.categoryId = Number(categoryId);

    const services = await prisma.service.findMany({
      where,
      include: includeCategory,
      orderBy: { id: 'asc' },
    });
    return successResponse(res, 200, 'Berhasil mengambil data antrian', services);
  } catch (error) {
    next(error);
  }
};

// GET /api/services/:id -> detail 1 antrian
export const getServiceById = async (req, res, next) => {
  try {
    const service = await prisma.service.findUnique({
      where: { id: req.params.id },
      include: includeCategory,
    });
    if (!service) throw new AppError(404, 'Antrian servis tidak ditemukan');

    return successResponse(res, 200, 'Berhasil mengambil detail antrian', service);
  } catch (error) {
    next(error);
  }
};

// POST /api/services -> tambah antrian baru
export const createService = async (req, res, next) => {
  try {
    const data = pickServiceData(req.body);
    await ensureCategoryExists(data.categoryId);

    const service = await prisma.service.create({ data, include: includeCategory });
    return successResponse(res, 201, 'Antrian servis berhasil ditambahkan', service);
  } catch (error) {
    next(error);
  }
};

// PUT / PATCH /api/services/:id -> ubah antrian
export const updateService = async (req, res, next) => {
  try {
    const data = pickServiceData(req.body);
    await ensureCategoryExists(data.categoryId);

    const service = await prisma.service.update({
      where: { id: req.params.id },
      data,
      include: includeCategory,
    });
    return successResponse(res, 200, 'Antrian servis berhasil diperbarui', service);
  } catch (error) {
    next(error); // id tidak ada -> P2025 -> 404 (di errorHandler)
  }
};

// DELETE /api/services/:id -> hapus antrian
export const deleteService = async (req, res, next) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};
