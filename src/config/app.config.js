// ============================================================
// app.config.js -> semua konfigurasi aplikasi dikumpulkan di sini
// Nilainya dibaca dari file .env (lihat .env.example)
// ============================================================

import 'dotenv/config';

const config = {
  port: Number(process.env.PORT) || 3000,
  // Origin yang boleh akses API (CORS). Pisahkan dengan koma kalau lebih dari satu.
  // "*" artinya semua origin boleh.
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

export default config;
