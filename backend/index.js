// src/models/index.js
import sequelize from './config/db.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import ProductImage from './models/ProductImage.js';
import ProductVariant from './models/ProductVariant.js';
import User from './models/User.js';


// 1. Kategori ke Produk (DIUBAH MENJADI CASCADE)
Category.hasMany(Product, { 
  foreignKey: 'categoryId', // Disamakan dengan req.body.categoryId di controller
  as: 'products', 
  onDelete: 'CASCADE',      // 🌟 KUNCI EMAS: Kategori dihapus, produk ikut musnah!
  onUpdate: 'CASCADE',
  hooks: true 
});
Product.belongsTo(Category, { 
  foreignKey: 'categoryId', 
  as: 'category' 
});

// 2. Produk ke Gambar
Product.hasMany(ProductImage, { 
  foreignKey: 'productId', 
  as: 'images', 
  onDelete: 'CASCADE', 
  onUpdate: 'CASCADE' 
});
ProductImage.belongsTo(Product, { 
  foreignKey: 'productId', 
  as: 'product' 
});

// 3. Produk ke Varian Stok
Product.hasMany(ProductVariant, { 
  foreignKey: 'productId', 
  as: 'variants', 
  onDelete: 'CASCADE', 
  onUpdate: 'CASCADE' 
});
ProductVariant.belongsTo(Product, { 
  foreignKey: 'productId', 
  as: 'product' 
});

export {
  sequelize,
  Category, 
  Product,
  ProductImage,
  ProductVariant,
  User
};