import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { createServer } from 'http'; 
import { Server } from 'socket.io'; 
import cors from 'cors';
import { sequelize } from './index.js'; 
import { fn, col, Op } from 'sequelize';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';
import Order from './models/Order.js';
import Product from './models/Product.js'
import ProductVariant from './models/ProductVariant.js';
import cookieParser from 'cookie-parser';
import midtransClient from 'midtrans-client';

let snap = new midtransClient.Snap({
    isProduction: false,
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});


const app = express();
const server = createServer(app); 

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log(`🔌 Ada user konek ke socket: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log('❌ User diskonek dari socket');
  });
});

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true,               
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With']
}));

app.use(express.json());
app.use(cookieParser()); 

app.use('/api/v1/auth', authRoutes);       
app.use('/api/v1/products', productRoutes); 
app.use('/api/v1/users', userRoutes);
app.use('/uploads', express.static('public/uploads'));
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
    res.send('API E-Commerce Fashion Backend Berjalan Lancar!');
});

app.get('/api/admin/dashboard-stats', async (req, res) => {
  try {
    const totalProducts = await Product.count();

    const criticalStockItems = await ProductVariant.findAll({
      where: { stock: { [Op.lte]: 5 } },
      include: [{ model: Product, as: 'product', attributes: ['name'] }],
      limit: 5,
      order: [['stock', 'ASC']]
    });

    const activeOrdersCount = await Order.count({
      where: { status: { [Op.in]: ['pending', 'paid'] } }
    });

    const successOrders = await Order.findAll({
      where: { status: 'completed' } 
    });

    const successTransactionsCount = successOrders.length;

    let totalRevenue = 0;
    const monthlyRevenueArray = Array(12).fill(0); 

    successOrders.forEach(order => {
      let items = order.items;
      if (typeof items === 'string') {
        try { items = JSON.parse(items); } catch (e) { items = []; }
      }

      if (Array.isArray(items)) {
        items.forEach(item => {
          if (item.id !== 'SHIPPING-COST' && !(typeof item.id === 'string' && item.id.includes('SHIPPING'))) {
            const itemRevenue = parseFloat(item.price) * parseInt(item.qty || item.quantity || 1);
            totalRevenue += itemRevenue;

            const orderDate = new Date(order.createdAt);
            const monthIndex = orderDate.getMonth(); 
            monthlyRevenueArray[monthIndex] += itemRevenue;
          }
        });
      }
    });

    return res.status(200).json({
      revenue: totalRevenue,
      activeOrders: activeOrdersCount,
      totalProducts: totalProducts,
      successTransactions: successTransactionsCount,
      chartData: monthlyRevenueArray, 
      criticalStock: criticalStockItems.map(item => ({
        id: item.id,
        name: item.product?.name || 'Unknown Product',
        size: item.size,
        stock: item.stock
      }))
    });

  } catch (error) {
    console.error("❌ DASHBOARD ERROR:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/checkout', async (req, res) => {
  try {
    const { orderId, grossAmount, customerDetails, itemDetails } = req.body;

    await Order.create({
      order_id: orderId,
      user_email: customerDetails?.email || 'customer@email.com',
      customer_name: customerDetails?.name || 'Customer',
      customer_phone: customerDetails?.phone || '',
      shipping_address: customerDetails?.address || '',
      shipping_city: customerDetails?.city || '',
      total_amount: grossAmount,
      status: 'pending',
      items: itemDetails 
    });

    const SERVER_KEY = 'Mid-server-YccVw0tDn97-tkWPzb1MdoTK'; 
    const tokenBase64 = Buffer.from(SERVER_KEY + ':').toString('base64');

    const response = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Basic ${tokenBase64}`
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: grossAmount },
        customer_details: { 
          first_name: customerDetails?.name || 'Customer', 
          phone: customerDetails?.phone || '',
          email: customerDetails?.email || '', 
          shipping_address: {                 
            first_name: customerDetails?.name || 'Customer',
            phone: customerDetails?.phone || '',
            address: customerDetails?.address || '',
            city: customerDetails?.city || ''
          }
        },
        item_details: itemDetails
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.message || 'Ditolak Midtrans' });

    return res.status(200).json(data);
  } catch (error) {
    console.error("ERROR CHECKOUT:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/midtrans-callback', async (req, res) => {
  try {
    const { order_id, transaction_status, fraud_status } = req.body;
    console.log(`\n========== RADAR MIDTRANS START ==========`);
    console.log(`📡 Menangkap Webhook | Order ID: ${order_id} | Status: ${transaction_status}`);

    if (transaction_status === 'settlement' || (transaction_status === 'capture' && fraud_status === 'accept')) {
      const order = await Order.findByPk(order_id);
      
      if (!order) {
        console.log(`❌ RADAR: Order ID ${order_id} TIDAK DITEMUKAN di database! Proses stop.`);
        return res.status(404).send('Order tidak ditemukan');
      }

      console.log(`📊 RADAR: Status Order saat ini di database adalah = [${order.status}]`);

      if (order.status !== 'paid') {
        order.status = 'paid';
        await order.save();
        console.log(`✅ RADAR: Status order berhasil diubah menjadi PAID di database.`);
        
        io.emit(`order-updated-${order.user_email}`, { order_id: order_id, status: 'paid' });

        let itemsBought = order.items;
        console.log(`📝 RADAR: Tipe data order.items dari DB adalah = ${typeof itemsBought}`);
        console.log(`📦 RADAR: Isi mentah order.items =`, itemsBought);

        if (typeof itemsBought === 'string') {
          try {
            itemsBought = JSON.parse(itemsBought);
            console.log(`🧠 RADAR: Sukses parsing string ke Array JSON.`);
          } catch (e) {
            console.error("❌ RADAR: Gagal parse JSON string:", e.message);
          }
        }

        console.log(`❓ RADAR: Apakah itemsBought sudah berupa Array murni? = ${Array.isArray(itemsBought)}`);

        if (Array.isArray(itemsBought)) {
          console.log(`🔄 RADAR: Memulai perulangan (looping) data barang...`);
          for (const item of itemsBought) {
            console.log(`👉 Loop item: ID=${item.id}, Name=${item.name}, Qty=${item.quantity}`);
            
            if (item.id === 'SHIPPING-COST' || (typeof item.id === 'string' && item.id.includes('SHIPPING'))) {
              console.log(`🚚 RADAR: [SKIP] Mengabaikan ${item.name} karena ini ongkir.`);
              continue;
            }

            const targetVariantId = item.id;
            console.log(`🔍 RADAR: Mencari di tabel product_variants dengan ID: ${targetVariantId}`);
            
            const variant = await ProductVariant.findByPk(targetVariantId);
            
            if (variant) {
              console.log(`📖 RADAR: Varian KETEMU! Size: ${variant.size} | Stok Lama: ${variant.stock}`);
              
              const stokAwal = parseInt(variant.stock);
              const qtyBeli = parseInt(item.quantity);
              
              variant.stock = stokAwal - qtyBeli;
              if (variant.stock < 0) variant.stock = 0; 
              
              await variant.save();
              console.log(`📉 RADAR: [SUKSES LOG] Stok baru Varian ID ${variant.id} berhasil di-save! Sekarang bernilai: ${variant.stock}`);

              io.emit('global-stock-update', {
                variant_id: variant.id, 
                new_stock: variant.stock
              });
              console.log(`📢 RADAR: Sinyal real-time stock update disiarkan untuk Varian ID ${variant.id}`);

            } else {
              console.log(`❌ RADAR: Varian dengan ID ${targetVariantId} TIDAK KETEMU di tabel product_variants!`);
            }
          }
        } else {
          console.log(`❌ RADAR: Gagal eksekusi loop karena itemsBought bukan Array!`);
        }

      } else {
        console.log(`⚠️ RADAR PENGAMAN: Order ini statusnya SUDAH PAID duluan di database!`);
      }
    }

    console.log(`========== RADAR MIDTRANS END ==========\n`);
    return res.status(200).send('OK');
  } catch (error) {
    console.error("💥 RADAR CRASH:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: 'Email parameter wajib diisi!' });

    const userOrders = await Order.findAll({
      where: { user_email: email },
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json(userOrders);
  } catch (error) {
    console.error("ERROR GET ORDERS:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.put('/api/orders/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: 'Order tidak ditemukan' });
    
    order.status = 'completed';
    await order.save();

    io.emit(`order-updated-${order.user_email}`, { order_id: id, status: 'completed' });

    return res.status(200).json({ message: 'Pesanan telah selesai dikonfirmasi pelanggan.' });
  } catch (error) {
    console.error("ERROR COMPLETE ORDER:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/orders/:id/ship', async (req, res) => {
  try {
    const { id } = req.params;
    const { resi_number } = req.body; 

    if (!resi_number) {
      return res.status(400).json({ error: 'Nomor resi wajib diisi untuk pengiriman!' });
    }

    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: 'Order tidak ditemukan' });

    order.status = 'shipping';
    order.resi_number = resi_number;
    await order.save();

    io.emit(`order-updated-${order.user_email}`, { 
      order_id: id, 
      status: 'shipping',
      resi_number: resi_number 
    });

    return res.status(200).json({ 
      message: 'Pesanan berhasil diperbarui ke status PENGIRIMAN.',
      order 
    });
  } catch (error) {
    console.error("ERROR ADMIN SHIP ORDER:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/orders', async (req, res) => {
  try {
    const allOrders = await Order.findAll({
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json(allOrders);
  } catch (error) {
    console.error("ERROR ADMIN GET ALL ORDERS:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/orders/:id/arrive', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: 'Order tidak ditemukan' });

    order.status = 'delivered'; 
    await order.save();

    io.emit(`order-updated-${order.user_email}`, { order_id: id, status: 'delivered' });

    return res.status(200).json({ message: 'Kurir melaporkan paket telah sampai di tujuan.', order });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('Koneksi ke database MySQL BERHASIL!');

        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0;');
        // PERBAIKAN: Menghapus alter: true agar tidak merusak baris key index database MySQL
        await sequelize.sync(); 
        console.log('Database CYO Store Berhasil Dihubungkan.');
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1;');

        const PORT = process.env.PORT || 5000;
        server.listen(PORT, () => {
            console.log(`🚀 Server backend + Socket.io berjalan lancar di port ${PORT}`);
        });
    } catch (error) {
        console.error('Proses inisialisasi backend GAGAL:', error.message);
        process.exit(1);
    }
};

startServer();