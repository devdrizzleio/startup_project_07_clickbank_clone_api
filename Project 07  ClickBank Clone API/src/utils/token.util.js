import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    env.jwtSecret,
    { expiresIn: env.jwtExpire }
  );
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }
};