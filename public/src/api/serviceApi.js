// ============================================================
// serviceApi.js -> semua pemanggilan REST API (pengganti state.js Week 1)
// Dulu data disimpan di array sementara, sekarang disimpan di
// database MySQL lewat backend Express memakai fetch() + async/await.
// ============================================================

// Alamat backend. Kalau frontend dibuka dari Live Server (port lain),
// request tetap ke port 3000 dan diizinkan oleh CORS di backend.
const API_URL = 'http://localhost:3000/api';

// Fungsi umum untuk memanggil API dan menangani error-nya
const request = async (endpoint, options = {}) => {
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    // fetch hanya gagal di sini kalau server mati / tidak bisa dihubungi
    throw new Error('Tidak bisa terhubung ke server. Pastikan backend sudah jalan (npm start).');
  }

  // 204 No Content (hasil DELETE) tidak punya body
  if (response.status === 204) return null;

  const result = await response.json();

  // Status 4xx / 5xx -> lempar error berisi pesan dari backend
  if (!response.ok) {
    const error = new Error(result.message || 'Terjadi kesalahan');
    error.errors = result.errors; // detail error per field (dari validator)
    throw error;
  }

  return result.data;
};

// ---------- Kategori ----------
export const fetchCategories = () => request('/categories');

// ---------- Antrian servis ----------
// Pakai template literal + encodeURIComponent supaya keyword aman di URL
export const fetchServices = (search = '') =>
  request(`/services${search ? `?search=${encodeURIComponent(search)}` : ''}`);

export const createService = (data) =>
  request('/services', { method: 'POST', body: JSON.stringify(data) });

export const updateService = (id, data) =>
  request(`/services/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteService = (id) => request(`/services/${id}`, { method: 'DELETE' });
