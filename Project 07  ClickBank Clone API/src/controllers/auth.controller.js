import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { getDriver } from '../config/neo4j.js';
import { generateToken } from '../utils/token.util.js';
import { QUERIES } from '../models/queries.js';

export const register = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const { name, email, password, role = 'affiliate' } = req.body;
    
    const existing = await session.run(QUERIES.FIND_USER_BY_EMAIL, { email });
    if (existing.records.length) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    const hashed = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    
    const result = await session.run(QUERIES.CREATE_USER, {
      id: userId,
      name,
      email,
      password: hashed,
      role
    });
    
    // If registering as affiliate, create affiliate profile
    if (role === 'affiliate') {
      const { nanoid } = await import('nanoid');
      const trackingId = nanoid(10);
      
      await session.run(QUERIES.CREATE_AFFILIATE, {
        id: uuidv4(),
        userId,
        trackingId,
        commissionRate: parseFloat(process.env.DEFAULT_COMMISSION_RATE) || 0.30,
        tier: 'BRONZE'
      });
    }
    
    const user = result.records[0].get('u').properties;
    delete user.password;
    
    res.status(201).json({
      success: true,
      data: {
        user,
        token: generateToken(user.id, user.role)
      }
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const login = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const { email, password } = req.body;
    
    const result = await session.run(QUERIES.FIND_USER_BY_EMAIL, { email });
    if (!result.records.length) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.records[0].get('u').properties;
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    delete user.password;
    res.json({
      success: true,
      data: {
        user,
        token: generateToken(user.id, user.role)
      }
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const profile = async (req, res) => {
  res.json({ success: true, data: req.user });
};