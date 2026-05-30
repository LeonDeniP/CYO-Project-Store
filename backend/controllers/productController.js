// src/controllers/productController.js
import { Op } from 'sequelize';
import { Product, ProductImage, ProductVariant, Category } from '../index.js';
import fs from 'fs';
import path from 'path';

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        { model: ProductImage, as: 'images', attributes: ['imageUrl', 'isPrimary'] },
        { model: Category, as: 'category', attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']] // Produk terbaru di atas
    });

    res.status(200).json({ status: 'success', results: products.length, data: products });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 🌟 FUNGSI BARU: Ambil satu detail produk berdasarkan ID (Untuk Form Edit Admin)
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: ProductImage, as: 'images' },
        { model: ProductVariant, as: 'variants' }
      ]
    });

    if (!product) {
      return res.status(404).json({ status: 'fail', message: 'Produk tidak ditemukan!' });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 2. AMBIL SATU DETAIL PRODUK SECARA SPESIFIK (Untuk ProductDetailView)
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      // 🌟 PERBAIKAN 1: Longgarkan status agar saat testing mode draft/published tetap bisa diakses detailnya
      where: { slug: req.params.slug }, 
      include: [
        { 
          model: ProductImage, 
          as: 'images',
          attributes: ['id', 'imageUrl', 'isPrimary'] 
        },
        { 
          model: ProductVariant, 
          as: 'variants',
          attributes: ['id', 'size', 'stock'] 
        },
        // 🌟 PERBAIKAN 2: Tambahkan model Category agar info kategori muncul di detail produk!
        { 
          model: Category, 
          as: 'category', 
          attributes: ['id', 'name', 'slug'] 
        }
      ]
    });

    if (!product) {
      return res.status(404).json({ status: 'fail', message: 'Baju/Produk tidak ditemukan!' });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    // 1. Ambil data 'variants' juga dari body
    const { name, slug, description, price, categoryId, status, variants } = req.body;

    const newProduct = await Product.create({ 
      name, slug, description, price, categoryId, status 
    });

    // 2. Jika ada file foto, simpan seperti biasa
    if (req.files && req.files.length > 0) {
      const imageRecords = req.files.map((file, index) => ({
        productId: newProduct.id,
        imageUrl: `/uploads/${file.filename}`,
        isPrimary: index === 0
      }));
      await ProductImage.bulkCreate(imageRecords);
    }

    // 3. 🌟 BARU: Jika ada data varian ukuran & stok, simpan ke tabel ProductVariant
    if (variants) {
      // Frontend akan mengirim array objek, misal: [{"size": "M", "stock": 10}, {"size": "L", "stock": 5}]
      const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;
      
      const variantRecords = parsedVariants.map(v => ({
        productId: newProduct.id,
        size: v.size,
        stock: Number(v.stock)
      }));
      
      await ProductVariant.bulkCreate(variantRecords);
    }

    res.status(201).json({ status: 'success', data: newProduct });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, price, categoryId, status, keepImages, variants } = req.body;

    const [updated] = await Product.update({ name, slug, description, price, categoryId, status }, { where: { id } });

    if (!updated) return res.status(404).json({ status: 'fail', message: 'Produk tidak ditemukan!' });
    
    // Olah sinkronisasi foto lama vs foto baru
    if (keepImages) {
      const remainingImages = JSON.parse(keepImages);
      const remainingIds = remainingImages.map(img => img.id);

      // Cari tahu foto apa saja yang dihapus oleh admin di form edit
      const imagesToDelete = await ProductImage.findAll({
        where: { product_id: id, id: { [Op.notIn]: remainingIds } }
      });

      // Hapus file fisik foto yang dibuang dari folder uploads
      imagesToDelete.forEach(img => {
        const filePath = path.join(process.cwd(), img.imageUrl);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });

      // Hapus record-nya dari database tabel images
      await ProductImage.destroy({ where: { product_id: id, id: { [Op.notIn]: remainingIds } } });
    }

    // Jika ada kiriman file foto baru lewat form edit, tambahkan ke database
    if (req.files && req.files.length > 0) {
      // Cek apakah produk sudah punya cover primer saat ini
      const hasPrimary = await ProductImage.findOne({ where: { product_id: id, is_primary: true } });

      const imageRecords = req.files.map((file, index) => ({
        productId: id,
        imageUrl: `/uploads/${file.filename}`,
        isPrimary: !hasPrimary && index === 0 // Jadikan primary hanya jika belum ada cover aktif
      }));
      await ProductImage.bulkCreate(imageRecords);
    }

    if (variants) {
      const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;

      // Hapus semua varian lama milik produk ini terlebih dahulu
      await ProductVariant.destroy({ where: { product_id: id } });

      // Masukkan barisan varian baru hasil edit admin
      const variantRecords = parsedVariants.map(v => ({
        productId: id,
        size: v.size,
        stock: Number(v.stock)
      }));
      
      await ProductVariant.bulkCreate(variantRecords);
    }

    const updatedProduct = await Product.findByPk(id);
    res.status(200).json({ status: 'success', message: 'Produk berhasil diperbarui!', data: updatedProduct });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // 🌟 LANGKAH PERTAMA: Ambil daftar seluruh foto produk ini dari database sebelum datanya dihapus
    const productImages = await ProductImage.findAll({ where: { product_id: id } });

    // 🌟 LANGKAH KEDUA: Hapus satu per satu file fisiknya dari folder uploads/
    productImages.forEach(img => {
      // process.cwd() menunjuk ke direktori utama root backend kamu
      const filePath = path.join(process.cwd(), img.imageUrl);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath); // Hapus file dari penyimpanan server
        console.log(`Berhasil membersihkan file sampah: ${img.imageUrl}`);
      }
    });

    // LANGKAH KETIGA: Eksekusi hapus data produk dari database (Relasi tabel image akan ikut terhapus otomatis jika diset CASCADE)
    const deleted = await Product.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({ status: 'fail', message: 'Produk tidak ditemukan!' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Produk beserta seluruh berkas foto fisiknya berhasil dimusnahkan!'
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 1. Ambil Semua Kategori
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });
    res.status(200).json({ status: 'success', data: categories });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 2. Buat Kategori Baru
export const createCategory = async (req, res) => {
  try {
    const { name, slug } = req.body;
    
    // Cek duplikasi slug/nama
    const categoryExists = await Category.findOne({ where: { slug } });
    if (categoryExists) {
      return res.status(400).json({ status: 'fail', message: 'Kategori atau slug sudah terdaftar!' });
    }

    const newCategory = await Category.create({ name, slug });
    res.status(201).json({ status: 'success', data: newCategory });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 3. Hapus Kategori (Otomatis Menghapus Produk di Dalamnya via Cascade)
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({ status: 'fail', message: 'Kategori tidak ditemukan!' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Kategori beserta semua produk di dalamnya berhasil dihapus!'
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};