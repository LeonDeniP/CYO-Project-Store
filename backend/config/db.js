// backend/config/db.js
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

// Pastikan dotenv dikonfigurasi jika file ini diakses terpisah
dotenv.config();

// Inisialisasi koneksi ke MySQL menggunakan variabel dari file .env
const sequelize = new Sequelize(
  process.env.DB_NAME || 'cyo_store',     // Nama database Anda
  process.env.DB_USER || 'root',          // Username MySQL (bawaan biasanya root)
  process.env.DB_PASSWORD || '',          // Password MySQL Anda
  {
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false,                       // Set ke console.log jika ingin melihat log query SQL asli
    define: {
      timestamps: true,                   // Otomatis membuat kolom createdAt dan updatedAt
      underscored: true,                  // Otomatis mengubah camelCase menjadi snake_case (misal: categoryId menjadi category_id)
    },
    pool: {
      max: 2,
      min: 0,
      acquire: 60000,
      idle: 10000
    }
  }
);

export default sequelize;