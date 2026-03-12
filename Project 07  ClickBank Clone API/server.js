import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import serverless from 'serverless-http';
import rateLimit from 'express-rate-limit';

import { connectNeo4j } from './src/config/neo4j.js';
import authRoutes from './src/routes/auth.routes.js';
import productRoutes from './src/routes/product.routes.js';
import affiliateRoutes from './src/routes/affiliate.routes.js';
import saleRoutes from './src/routes/sale.routes.js';
import payoutRoutes from './src/routes/payout.routes.js';
import { errorHandler } from './src/middleware/error.middleware.js';
import { logger } from './src/middleware/logger.middleware.js';

dotenv.config();
connectNeo4j();

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(logger);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/affiliates', affiliateRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/payouts', payoutRoutes);

// Tracking pixel endpoint (public, no auth)
app.get('/track/:trackingId', async (req, res) => {
  // Increment click count for tracking ID
  // Redirect to product page or return 1x1 pixel
  res.set('Content-Type', 'image/gif');
  res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
});

// Health check
app.get('/health', (req, res) => res.json({ 
  status: 'ok', 
  service: 'ClickBank Clone API',
  timestamp: new Date().toISOString()
}));

app.use(errorHandler);

// Export for serverless
export const handler = serverless(app);

// Local development
if (process.env.NODE_ENV !== 'production') {
  app.listen(3000, () => console.log('💰 ClickBank Clone API running on http://localhost:3000'));
}