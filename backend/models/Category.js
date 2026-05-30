// src/models/Category.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js'; // Memastikan jalur ke koneksi database Anda benar

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
}, {
  timestamps: true,
  underscored: true,
  tableName: 'categories',
});

export default Category;