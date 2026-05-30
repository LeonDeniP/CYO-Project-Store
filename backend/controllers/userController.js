// backend/controllers/userController.js
import { User } from '../index.js'; // Sesuaikan jalur impor model User Anda

export const getAllUsers = async (req, res) => {
    try {
        // 2. Ambil mentah dulu tanpa membatasi atribut (tanpa select spesifik)
        const users = await User.findAll();

        console.log("ISI DATA USER DARI DB:", users); // 🌟 Intip di terminal backend

        return res.status(200).json({
            success: true,
            message: 'Berhasil mengambil daftar pengguna',
            data: users
        });
    } catch (error) {
        console.error('Error getAllUsers:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil data pengguna dari server.',
            error: error.message // Tampilkan error aslinya ke Postman
        });
    }
};