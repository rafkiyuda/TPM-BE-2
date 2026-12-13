// ============================================================
// app.js (frontend) -> ENTRY POINT + EVENT HANDLERS
// Perubahan dari Week 1: data tidak lagi disimpan di array,
// tapi diambil & disimpan ke backend lewat serviceApi.js (fetch).
// ============================================================

import {
  fetchCategories,
  fetchServices,
  createService,
  updateService,
  deleteService,
} from './api/serviceApi.js';
import { validateService } from './utils/helpers.js';
import {
  renderCategoryOptions,
  renderList,
  renderMessageRow,
  renderSummary,
  showStatus,
  showErrors,
  setFormMode,
  setLoading,
} from './ui/render.js';

const form = document.querySelector('#service-form');
const cancelBtn = document.querySelector('#cancel-btn');
const listEl = document.querySelector('#service-list');
const searchInput = document.querySelector('#search');

// Salinan data terakhir dari server, dipakai untuk mengisi form saat Edit
let services = [];
// id data yang sedang diedit (null = mode tambah)
let editingId = null;

// Ambil ulang daftar antrian dari backend lalu tampilkan
const loadServices = async () => {
  try {
    renderMessageRow('Memuat data dari server...');
    services = await fetchServices(searchInput.value.trim());
    renderList(services);
    renderSummary(services);
  } catch (error) {
    renderMessageRow('Gagal memuat data.');
    showStatus(error.message, 'error');
  }
};

// Baca semua nilai dari form, lalu kembalikan dalam bentuk object
const getFormData = () => {
  const formData = new FormData(form);
  return {
    ownerName: formData.get('ownerName').trim(),
    email: formData.get('email').trim(),
    plate: formData.get('plate').trim().toUpperCase(),
    categoryId: Number(formData.get('categoryId')) || '',
    cost: Number(formData.get('cost')),
  };
};

// Kembalikan form ke kondisi awal (mode tambah)
const resetForm = () => {
  form.reset();
  editingId = null;
  setFormMode(false);
  showErrors({});
};

// ---------------- EVENT: submit form (Tambah / Edit) ----------------
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = getFormData();
  const errors = validateService(data);
  showErrors(errors);

  if (Object.keys(errors).length > 0) {
    showStatus('Periksa kembali input yang masih salah.', 'error');
    return;
  }

  try {
    setLoading(true);
    showStatus('Menyimpan data ke server...');

    if (editingId) {
      await updateService(editingId, data); // PUT /api/services/:id
      showStatus(`Data ${data.plate} berhasil diperbarui!`, 'success');
    } else {
      await createService(data); // POST /api/services
      showStatus(`Antrian ${data.plate} berhasil ditambahkan!`, 'success');
    }

    resetForm();
    await loadServices();
  } catch (error) {
    // Kalau backend mengirim error per field (400), tampilkan di bawah input
    if (error.errors) showErrors(error.errors);
    showStatus(error.message, 'error');
  } finally {
    setLoading(false);
  }
});

// ---------------- EVENT: tombol Edit & Hapus di tabel ----------------
listEl.addEventListener('click', async (event) => {
  const { action, id } = event.target.dataset;
  if (!action) return;

  // id dari dataset berupa string, ubah ke number supaya cocok dengan data server
  const service = services.find((item) => item.id === Number(id));
  if (!service) return;

  if (action === 'edit') {
    const { ownerName, email, plate, categoryId, cost } = service;
    form.ownerName.value = ownerName;
    form.email.value = email;
    form.plate.value = plate;
    form.categoryId.value = categoryId;
    form.cost.value = cost;

    editingId = service.id;
    setFormMode(true);
    showStatus(`Sedang mengedit data ${plate}`);
    form.scrollIntoView({ behavior: 'smooth' });
  }

  if (action === 'delete' && confirm(`Hapus antrian ${service.plate}?`)) {
    try {
      showStatus('Menghapus data...');
      await deleteService(service.id); // DELETE /api/services/:id
      if (editingId === service.id) resetForm();
      showStatus(`Antrian ${service.plate} dihapus.`, 'success');
      await loadServices();
    } catch (error) {
      showStatus(error.message, 'error');
    }
  }
});

// ---------------- EVENT: tombol batal edit ----------------
cancelBtn.addEventListener('click', () => {
  resetForm();
  showStatus('Edit dibatalkan.');
});

// ---------------- EVENT: pencarian (dikirim ke backend ?search=) ----------------
// Pakai jeda 300ms supaya tidak request ke server di setiap ketikan
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadServices, 300);
});

// ---------------- INISIALISASI ----------------
const init = async () => {
  try {
    setLoading(true);
    showStatus('Menghubungkan ke server...');
    const categories = await fetchCategories(); // GET /api/categories
    renderCategoryOptions(categories);
    await loadServices(); // GET /api/services
    showStatus('Data berhasil dimuat dari database.', 'success');
  } catch (error) {
    showStatus(error.message, 'error');
    renderMessageRow('Gagal memuat data.');
  } finally {
    setLoading(false);
  }
};

init();
