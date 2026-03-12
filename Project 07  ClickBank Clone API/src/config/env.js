import dotenv from 'dotenv';
dotenv.config();

export default {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  
  neo4j: {
    uri: process.env.NEO4J_URI || 'bolt://localhost:7687',
    user: process.env.NEO4J_USER || 'neo4j',
    password: process.env.NEO4J_PASSWORD || 'password'
  },
  
  commission: {
    defaultRate: parseFloat(process.env.DEFAULT_COMMISSION_RATE) || 0.30,
    minPayout: parseFloat(process.env.MIN_PAYOUT) || 50,
    payoutSchedule: process.env.PAYOUT_SCHEDULE || 'monthly' // weekly, biweekly, monthly
  },
  
  tracking: {
    cookieDays: parseInt(process.env.TRACKING_COOKIE_DAYS) || 30,
    domain: process.env.TRACKING_DOMAIN || 'localhost'
  }
};