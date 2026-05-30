// src/middleware/authMiddleware.js
import jwt from 'jsonwebtoken';

export const protect = async (req, res, next) => {
  let token;

  // Cek apakah ada cookie bernama 'jwt' yang dikirim oleh browser
  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({ 
      status: 'fail', 
      message: 'Anda belum login! Silakan masuk terlebih dahulu.' 
    });
  }

  try {
    // 2. Verifikasi Token menggunakan kunci rahasia .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Simpan data user hasil dekripsi ke dalam objek request (req.user)
    req.user = decoded;
    
    next(); // Lolos verifikasi, izinkan lanjut ke fungsi utama (Controller)
  } catch (error) {
    return res.status(401).json({ 
      status: 'fail', 
      message: 'Token tidak valid atau sudah kedaluwarsa!' 
    });
  }
};

// Middleware tambahan khusus untuk mengunci gerbang Admin Dashboard
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'fail',
        message: 'Anda tidak memiliki izin (hak akses) untuk melakukan tindakan ini!'
      });
    }
    next();
  };
};