import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js'; // Sesuaikan path ke file database instance lo

const Order = sequelize.define('Order', {
  order_id: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false
  },
  user_email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  customer_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  customer_phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  shipping_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  shipping_city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  total_amount: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'paid', 'shipping', 'delivered', 'completed'),
    defaultValue: 'pending',
    allowNull: false
  },
  resi_number: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  items: {
    type: DataTypes.TEXT, // Menyimpan list produk yang dibeli sebagai string JSON agar praktis untuk porto
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('items');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('items', JSON.stringify(value));
    }
  }
}, {
  timestamps: true // Otomatis membuat kolom createdAt & updatedAt
});

export default Order;