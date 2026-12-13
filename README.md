# 🔧 BengkelKu — REST API Antrian Servis Motor

Mini Project 2 Back End (TPM). Lanjutan dari Mini Project 1 (Week 1): frontend antrian servis motor
sekarang terhubung ke **REST API Express.js** dengan database **MySQL** melalui **Prisma ORM**,
sehingga data tersimpan permanen (tidak hilang saat halaman di-refresh).

## Tema
**BengkelKu** — sistem antrian servis motor untuk bengkel kecil. Petugas mencatat motor yang masuk
(nama pemilik, email, plat nomor, jenis servis, estimasi biaya), lalu bisa mengedit dan menghapusnya.

## Teknologi
- Node.js + Express.js 5
- MySQL + Prisma ORM 6
- CORS, dotenv
- Frontend: HTML + Vanilla JavaScript (ES Modules) dari Week 1

## Database (Relasi 1-to-N)
```
Category (1) ─────< (N) Service
```
| Model | Field |
|---|---|
| `Category` (jenis servis) | id, name (unique), description, basePrice, createdAt, updatedAt |
| `Service` (antrian) | id, ownerName, email, plate, cost, **categoryId (FK)**, createdAt, updatedAt |

Seeder (`prisma/seed.js`) mengisi **5 kategori + 20 antrian = 25 data dummy**.

## Endpoint API
Base URL: `http://localhost:3000/api`

| Method | Endpoint | Keterangan | Status sukses |
|---|---|---|---|
| GET | `/categories` | Semua kategori (+ jumlah antrian) | 200 |
| GET | `/categories/:id` | Detail kategori + daftar antriannya | 200 |
| POST | `/categories` | Tambah kategori | 201 |
| PUT / PATCH | `/categories/:id` | Ubah kategori | 200 |
| DELETE | `/categories/:id` | Hapus kategori | 204 |
| GET | `/services` | Semua antrian + kategorinya (`?search=` & `?categoryId=` opsional) | 200 |
| GET | `/services/:id` | Detail antrian | 200 |
| POST | `/services` | Tambah antrian | 201 |
| PUT / PATCH | `/services/:id` | Ubah antrian | 200 |
| DELETE | `/services/:id` | Hapus antrian | 204 |

Contoh body `POST /api/services`:
```json
{
  "ownerName": "Budi Santoso",
  "email": "budi@mail.com",
  "plate": "B 1234 ABC",
  "cost": 120000,
  "categoryId": 1
}
```

### Format response
```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "Input tidak valid", "errors": { "email": "Format email tidak valid" } }
```

### Error handling
| Kondisi | Status |
|---|---|
| Input tidak valid / ID bukan angka / JSON rusak | 400 Bad Request |
| Nama kategori duplikat (Prisma `P2002`) | 400 Bad Request |
| Hapus kategori yang masih dipakai antrian (Prisma `P2003`) | 400 Bad Request |
| Data / endpoint tidak ditemukan (Prisma `P2025`) | 404 Not Found |
| Error lain yang tidak terduga | 500 Internal Server Error |

Semua controller memakai `try...catch` lalu meneruskan error ke middleware global `src/middlewares/errorHandler.js`.

## Struktur Folder
```
├── prisma/
│   ├── schema.prisma          # model Category & Service (relasi 1:N)
│   ├── migrations/            # file migration otomatis
│   └── seed.js                # 25 data dummy
├── public/                    # frontend Week 1 (sudah pakai fetch ke API)
│   ├── index.html
│   ├── css/style.css
│   └── src/
│       ├── api/serviceApi.js  # semua fetch() ke REST API
│       ├── ui/render.js       # DOM rendering
│       ├── utils/helpers.js   # validasi & format rupiah
│       └── app.js             # event handler
├── src/
│   ├── config/app.config.js
│   ├── controllers/categoryController.js
│   ├── controllers/serviceController.js
│   ├── routes/index.js
│   ├── routes/categoryRoutes.js
│   ├── routes/serviceRoutes.js
│   ├── middlewares/errorHandler.js
│   ├── middlewares/validator.js
│   └── utils/prismaClient.js, response.js
├── .env.example
├── app.js                     # setup Express (cors, json, routes, error handler)
├── server.js                  # menyalakan server
├── postman_collection.json    # koleksi pengujian API (positif & negatif)
└── package.json
```

## Cara Menjalankan
1. **Install dependency**
   ```bash
   npm install
   ```
2. **Siapkan database.** Nyalakan MySQL (XAMPP / Laragon / MySQL Server), lalu salin `.env.example` menjadi `.env`
   dan sesuaikan `DATABASE_URL`, contoh:
   ```
   DATABASE_URL="mysql://root:@localhost:3306/bengkelku"
   ```
3. **Buat tabel (migration) dan isi data dummy**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
4. **Jalankan server**
   ```bash
   npm run dev
   ```
5. **Buka frontend** di `http://localhost:3000` (disajikan langsung oleh Express).
   Bisa juga dibuka dengan **Live Server** VS Code dari folder `public/`; request tetap ke port 3000 dan diizinkan oleh CORS.

## Pengujian API (Postman)
1. Buka Postman → **Import** → pilih `postman_collection.json`.
2. Pastikan server jalan dan database baru saja di-seed (`npx prisma db seed`).
3. Klik kanan collection → **Run collection**. Ada 25 request (positif & negatif) beserta test otomatis status code.
