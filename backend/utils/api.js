import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1', // 🌟 Pastikan ada /api/v1 di sini
  withCredentials: true // Agar cookie token admin terkirim otomatis
});

export default api;