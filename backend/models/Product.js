// src/models/Product.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv4(),
    primaryKey: true,
  },
categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'category_id',
    references: {
      model: 'categories', // nama tabel induk
      key: 'id'} // Penamaan snake_case di MySQL asli
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price: {
    type: DataTypes.DECIMAL(12, 2), // Mampu menampung nominal hingga ratusan miliar rupiah dengan presisi tinggi
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('draft', 'published'),
    defaultValue: 'draft',
  },
}, {
  timestamps: true,
  underscored: true,
  tableName: 'products',
  indexes: [
    { unique: true, fields: ['slug'] } // Indexing kilat untuk pencarian URL katalog
  ]
});

export default Product;