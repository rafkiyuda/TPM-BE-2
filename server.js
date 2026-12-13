// ============================================================
// server.js -> titik masuk: menyalakan server Express
// Jalankan dengan: npm start  (atau npm run dev untuk auto-restart)
// ============================================================

import app from './app.js';
import config from './src/config/app.config.js';

app.listen(config.port, () => {
  console.log(`Server BengkelKu berjalan di http://localhost:${config.port}`);
  console.log(`API tersedia di http://localhost:${config.port}/api`);
});
