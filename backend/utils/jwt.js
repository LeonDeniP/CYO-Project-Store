// src/utils/jwt.js
import jwt from 'jsonwebtoken';

export const generateToken = (user) => {
  // Data yang disimpan di dalam token (Payload)
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role
  };

  // Membuat token bertanda tangan digital resmi
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};