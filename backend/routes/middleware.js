import { protect, restrictTo } from './src/middleware/authMiddleware.js';

// Halaman Katalog (Bisa diakses siapa saja tanpa token)
app.get('/api/products', getAllProducts);

// Halaman Checkout (Hanya bisa diakses jika user sudah login / punya JWT)
app.post('/api/checkout', protect, createOrder);

// Halaman Tambah Baju (Hanya bisa diakses jika user login DAN perannya adalah ADMIN)
app.post('/api/products', protect, restrictTo('admin'), createProduct);