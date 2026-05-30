import express from 'express';
import multer from 'multer';
import path from 'path';
import { 
  getAllProducts, 
  getProductBySlug, 
  getProductById,
  createProduct, 
  updateProduct, 
  deleteProduct,
  getAllCategories,
  createCategory,
  deleteCategory
} from '../controllers/productController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

// Setup Konfigurasi Penyimpanan File Gambar
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const router = express.Router();

// --- 1. RUTE KATEGORI ---
router.get('/categories', getAllCategories);      
router.post('/categories', createCategory);       
router.delete('/categories/:id', deleteCategory); 

// --- 2. RUTE PRODUK ---
router.get('/', getAllProducts);
router.get('/id/:id', getProductById); 
router.get('/:slug', getProductBySlug); 

// --- 3. RUTE PRIVATE ADMIN UNTUK PRODUK (Pasang upload.array untuk multiple gambar) ---
router.post('/', upload.array('images', 5), createProduct);      
router.put('/:id', upload.array('images', 5), updateProduct);     
router.delete('/:id', deleteProduct);  

export default router;