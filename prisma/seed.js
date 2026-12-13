// ============================================================
// seed.js -> mengisi database dengan data dummy
// Jalankan dengan: npx prisma db seed
// Total data: 5 kategori + 20 antrian servis = 25 data
// ============================================================

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Servis Rutin', description: 'Cek dan setel mesin berkala', basePrice: 75000 },
  { name: 'Ganti Oli', description: 'Ganti oli mesin dan oli gardan', basePrice: 50000 },
  { name: 'Ganti Ban', description: 'Ganti ban depan / belakang', basePrice: 30000 },
  { name: 'Turun Mesin', description: 'Bongkar total mesin motor', basePrice: 750000 },
  { name: 'Kelistrikan', description: 'Perbaikan aki, lampu, dan kabel', basePrice: 60000 },
];

// Data antrian. categoryName dipakai untuk mencari id kategori-nya nanti
const services = [
  { ownerName: 'Andi Wijaya', plate: 'B 1234 ABC', categoryName: 'Servis Rutin', cost: 120000 },
  { ownerName: 'Siti Rahma', plate: 'D 5678 XYZ', categoryName: 'Ganti Oli', cost: 65000 },
  { ownerName: 'Budi Santoso', plate: 'B 2211 KLM', categoryName: 'Ganti Ban', cost: 280000 },
  { ownerName: 'Dewi Lestari', plate: 'F 9087 QW', categoryName: 'Kelistrikan', cost: 150000 },
  { ownerName: 'Eko Prasetyo', plate: 'B 7788 TRE', categoryName: 'Turun Mesin', cost: 1500000 },
  { ownerName: 'Fitri Handayani', plate: 'D 1122 AS', categoryName: 'Servis Rutin', cost: 95000 },
  { ownerName: 'Gilang Ramadhan', plate: 'B 3344 GHJ', categoryName: 'Ganti Oli', cost: 55000 },
  { ownerName: 'Hana Pertiwi', plate: 'E 5566 UI', categoryName: 'Ganti Ban', cost: 320000 },
  { ownerName: 'Indra Kusuma', plate: 'B 9900 OP', categoryName: 'Kelistrikan', cost: 210000 },
  { ownerName: 'Joko Susilo', plate: 'AB 4321 ZX', categoryName: 'Servis Rutin', cost: 110000 },
  { ownerName: 'Kartika Sari', plate: 'B 8765 CV', categoryName: 'Ganti Oli', cost: 70000 },
  { ownerName: 'Lukman Hakim', plate: 'D 2468 BN', categoryName: 'Turun Mesin', cost: 1250000 },
  { ownerName: 'Maya Anggraini', plate: 'B 1357 MM', categoryName: 'Ganti Ban', cost: 260000 },
  { ownerName: 'Nanda Putra', plate: 'F 1010 NP', categoryName: 'Kelistrikan', cost: 90000 },
  { ownerName: 'Oki Setiawan', plate: 'B 2020 OK', categoryName: 'Servis Rutin', cost: 130000 },
  { ownerName: 'Putri Ayu', plate: 'E 3030 PA', categoryName: 'Ganti Oli', cost: 60000 },
  { ownerName: 'Rizky Maulana', plate: 'B 4040 RM', categoryName: 'Ganti Ban', cost: 300000 },
  { ownerName: 'Sari Wulandari', plate: 'D 5050 SW', categoryName: 'Kelistrikan', cost: 175000 },
  { ownerName: 'Taufik Hidayat', plate: 'B 6060 TH', categoryName: 'Turun Mesin', cost: 1800000 },
  { ownerName: 'Umi Kalsum', plate: 'AB 7070 UK', categoryName: 'Servis Rutin', cost: 100000 },
];

const main = async () => {
  // 1. Hapus data lama dulu (services duluan karena punya foreign key)
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();

  // Reset auto increment supaya id kembali mulai dari 1
  await prisma.$executeRaw`ALTER TABLE services AUTO_INCREMENT = 1`;
  await prisma.$executeRaw`ALTER TABLE categories AUTO_INCREMENT = 1`;

  // 2. Masukkan kategori satu per satu supaya kita dapat id-nya
  const createdCategories = [];
  for (const category of categories) {
    createdCategories.push(await prisma.category.create({ data: category }));
  }

  // 3. Ubah categoryName -> categoryId memakai find(), lalu buat email otomatis
  const serviceData = services.map(({ categoryName, ownerName, ...rest }) => ({
    ...rest,
    ownerName,
    email: `${ownerName.split(' ')[0].toLowerCase()}@mail.com`,
    categoryId: createdCategories.find((c) => c.name === categoryName).id,
  }));

  // 4. Masukkan semua antrian sekaligus
  await prisma.service.createMany({ data: serviceData });

  console.log(`Seed selesai: ${createdCategories.length} kategori, ${serviceData.length} antrian servis.`);
};

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    // Tutup koneksi database
    await prisma.$disconnect();
  });
