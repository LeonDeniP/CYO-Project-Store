// src/controllers/authController.js
import { User } from '../index.js';
import { generateToken } from '../utils/jwt.js';

// 1. FUNGSI REGISTER (Daftar Akun Baru)
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Cek apakah email sudah terdaftar
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ status: 'fail', message: 'Email sudah terdaftar!' });
    }

    // Buat user baru (Password otomatis di-hash oleh Hook di model User.js)
    const newUser = await User.create({ name, email, password, role });

    // Terbitkan JWT Token langsung setelah daftar sukses
    const token = generateToken(newUser);

    res.status(201).json({
      status: 'success',
      token,
      data: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// 2. FUNGSI LOGIN (Masuk Akun)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Cek apakah email dan password diisi
    if (!email || !password) {
      return res.status(400).json({ status: 'fail', message: 'Silakan masukkan email dan password!' });
    }

    // 2. Cari user berdasarkan email
    const user = await User.findOne({ where: { email } });
    
    // 3. Verifikasi keberadaan user dan kecocokan password (menggunakan method kustom correctPassword)
    if (!user || !(await user.correctPassword(password, user.password))) {
      return res.status(401).json({ status: 'fail', message: 'Email atau password salah!' });
    }

    // 4. Jika lolos semua verifikasi, kirim token JWT ke client
    const token = generateToken(user);

    const cookieOptions = {
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // Kedaluwarsa dalam 1 hari
      httpOnly: true, // Mengunci cookie agar tidak bisa diintip JavaScript
      secure: process.env.NODE_ENV === 'production', // Hanya aktif di HTTPS saat dionlinekan
      sameSite: 'lax' // Mencegah serangan CSRF
    };

    res.cookie('jwt', token, cookieOptions);

    res.status(200).json({
      status: 'success',
      data: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const logout = (req, res) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000), // Set kedaluwarsa dalam 10 detik
    httpOnly: true
  });
  res.status(200).json({ status: 'success', message: 'Berhasil keluar akun!' });
};