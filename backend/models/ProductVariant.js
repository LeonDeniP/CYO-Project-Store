// Contoh struktur Model ProductVariant (Sequelize)
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js'; // sesuaikan path

const ProductVariant = sequelize.define('ProductVariant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'product_id' // sesuaikan dengan snake_case di DB jika ada
  },
  size: {
    type: DataTypes.STRING,
    allowNull: false
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0 // Default 0 jika admin lupa mengisi
  }
}, {
  tableName: 'product_variants',
  underscored: true
});

export default ProductVariant;