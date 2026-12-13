// ============================================================
// prismaClient.js -> satu instance PrismaClient untuk seluruh aplikasi
// Jangan bikin "new PrismaClient()" berkali-kali di tiap file,
// karena setiap instance membuka koneksi database sendiri.
// ============================================================

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
