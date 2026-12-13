// ============================================================
// helpers.js -> fungsi-fungsi kecil yang bisa dipakai di mana saja
// ============================================================

// Format angka jadi Rupiah, contoh: 150000 -> "Rp 150.000"
export const formatRupiah = (number) =>
  `Rp ${number.toLocaleString('id-ID')}`;

// Validasi data form di sisi frontend (backend juga memvalidasi ulang).
// Mengembalikan object berisi pesan error. Kosong = semua valid.
export const validateService = ({ ownerName, email, plate, categoryId, cost }) => {
  const errors = {};

  if (!ownerName.trim()) {
    errors.ownerName = 'Nama pemilik wajib diisi';
  } else if (ownerName.trim().length < 3) {
    errors.ownerName = 'Nama minimal 3 karakter';
  }

  // Regex sederhana untuk cek format email
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim()) {
    errors.email = 'Email wajib diisi';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Format email tidak valid';
  }

  if (!plate.trim()) {
    errors.plate = 'Plat nomor wajib diisi';
  }

  if (!categoryId) {
    errors.categoryId = 'Pilih jenis servis';
  }

  if (Number.isNaN(cost) || cost <= 0) {
    errors.cost = 'Biaya harus berupa angka lebih dari 0';
  }

  return errors;
};
