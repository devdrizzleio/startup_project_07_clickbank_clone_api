import { v4 as uuidv4 } from 'uuid';
import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';
import { payoutService } from '../services/payout.service.js';
import { PAYOUT_STATUS } from '../constants/commission-types.js';

export const requestPayout = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const { amount, paymentMethod, paymentDetails } = req.body;
    
    // Get affiliate
    const affiliate = await session.run(QUERIES.FIND_AFFILIATE_BY_USER, {
      userId: req.user.id
    });
    
    if (!affiliate.records.length) {
      return res.status(404).json({ error: 'Affiliate profile not found' });
    }
    
    const affiliateData = affiliate.records[0].get('a').properties;
    
    // Check minimum payout
    if (amount < parseFloat(process.env.MIN_PAYOUT)) {
      return res.status(400).json({
        error: `Minimum payout amount is $${process.env.MIN_PAYOUT}`
      });
    }
    
    // Check available balance
    const stats = await session.run(QUERIES.GET_AFFILIATE_STATS, {
      affiliateId: affiliateData.id
    });
    
    const available = (stats.records[0].get('totalCommission')?.toNumber() || 0) -
                     (stats.records[0].get('totalPaid')?.toNumber() || 0);
    
    if (amount > available) {
      return res.status(400).json({
        error: `Insufficient balance. Available: $${available}`
      });
    }
    
    // Create payout
    const payout = await payoutService.createPayout({
      affiliateId: affiliateData.id,
      amount,
      paymentMethod,
      paymentDetails,
      period: new Date().toISOString().slice(0, 7) // YYYY-MM
    });
    
    res.status(201).json({ success: true, data: payout });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getMyPayouts = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const affiliate = await session.run(QUERIES.FIND_AFFILIATE_BY_USER, {
      userId: req.user.id
    });
    
    if (!affiliate.records.length) {
      return res.status(404).json({ error: 'Affiliate profile not found' });
    }
    
    const affiliateId = affiliate.records[0].get('a').properties.id;
    
    const result = await session.run(QUERIES.FIND_AFFILIATE_PAYOUTS, {
      affiliateId
    });
    
    const payouts = result.records.map(r => r.get('p').properties);
    
    res.json({ success: true, data: payouts });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

// Admin endpoints
export const getPendingPayouts = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(QUERIES.FIND_PENDING_PAYOUTS);
    
    const payouts = result.records.map(r => r.get('p').properties);
    
    res.json({ success: true, data: payouts });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const processPayout = async (req, res, next) => {
  const session = getDriver().session();
  const tx = await session.beginTransaction();
  
  try {
    const { id } = req.params;
    const { transactionId, notes } = req.body;
    
    // Update payout status
    const result = await tx.run(
      `MATCH (p:Payout {id: $id})
       SET p.status = $status,
           p.transactionId = $transactionId,
           p.processedAt = datetime(),
           p.notes = $notes
       RETURN p`,
      {
        id,
        status: PAYOUT_STATUS.COMPLETED,
        transactionId,
        notes
      }
    );
    
    if (!result.records.length) {
      await tx.rollback();
      return res.status(404).json({ error: 'Payout not found' });
    }
    
    // Update affiliate totalPaid
    const payout = result.records[0].get('p').properties;
    
    await tx.run(
      `MATCH (a:Affiliate {id: $affiliateId})
       SET a.totalPaid = a.totalPaid + $amount`,
      { affiliateId: payout.affiliateId, amount: payout.amount }
    );
    
    await tx.commit();
    
    res.json({ success: true, data: payout });
  } catch (error) {
    await tx.rollback();
    next(error);
  } finally {
    await session.close();
  }
};