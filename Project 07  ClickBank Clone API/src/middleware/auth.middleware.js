import jwt from 'jsonwebtoken';
import { getDriver } from '../config/neo4j.js';
import env from '../config/env.js';

export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const decoded = jwt.verify(token, env.jwtSecret);
    const session = getDriver().session();
    
    const result = await session.run(
      'MATCH (u:User {id: $id}) RETURN u',
      { id: decoded.id }
    );
    
    await session.close();
    
    if (!result.records.length) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    const user = result.records[0].get('u').properties;
    delete user.password;
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, env.jwtSecret);
      const session = getDriver().session();
      const result = await session.run('MATCH (u:User {id: $id}) RETURN u', { id: decoded.id });
      await session.close();
      
      if (result.records.length) {
        const user = result.records[0].get('u').properties;
        delete user.password;
        req.user = user;
      }
    }
    next();
  } catch {
    next();
  }
};