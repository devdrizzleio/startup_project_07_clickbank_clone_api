import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';
import { TIER_RULES } from '../constants/commission-types.js';

export const getAffiliateProfile = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(QUERIES.FIND_AFFILIATE_BY_USER, {
      userId: req.user.id
    });
    
    if (!result.records.length) {
      return res.status(404).json({ error: 'Affiliate profile not found' });
    }
    
    const affiliate = result.records[0].get('a').properties;
    
    // Get stats
    const statsResult = await session.run(QUERIES.GET_AFFILIATE_STATS, {
      affiliateId: affiliate.id
    });
    
    const stats = statsResult.records[0]?.properties || {};
    
    res.json({
      success: true,
      data: {
        ...affiliate,
        stats: {
          clicks: stats.clicks?.toNumber() || 0,
          conversions: stats.conversions?.toNumber() || 0,
          totalSales: stats.totalSales?.toNumber() || 0,
          totalCommission: stats.totalCommission?.toNumber() || 0,
          lifetimeEarned: stats.lifetimeEarned?.toNumber() || 0,
          totalPaid: stats.totalPaid?.toNumber() || 0,
          conversionRate: stats.clicks ? ((stats.conversions / stats.clicks) * 100).toFixed(2) : 0
        }
      }
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getAffiliateSales = async (req, res, next) => {
  const session = getDriver().session();
  try {
    // Get affiliate ID
    const affiliate = await session.run(QUERIES.FIND_AFFILIATE_BY_USER, {
      userId: req.user.id
    });
    
    if (!affiliate.records.length) {
      return res.status(404).json({ error: 'Affiliate profile not found' });
    }
    
    const affiliateId = affiliate.records[0].get('a').properties.id;
    
    const result = await session.run(QUERIES.FIND_AFFILIATE_SALES, {
      affiliateId
    });
    
    const sales = result.records.map(r => r.get('s').properties);
    
    res.json({ success: true, data: sales });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const generateTrackingLink = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const { productId } = req.body;
    
    const affiliate = await session.run(QUERIES.FIND_AFFILIATE_BY_USER, {
      userId: req.user.id
    });
    
    if (!affiliate.records.length) {
      return res.status(404).json({ error: 'Affiliate profile not found' });
    }
    
    const trackingId = affiliate.records[0].get('a').properties.trackingId;
    
    const trackingUrl = `${process.env.TRACKING_DOMAIN}/track/${trackingId}?product=${productId}`;
    
    res.json({
      success: true,
      data: {
        trackingUrl,
        trackingId,
        destinationUrl: `${process.env.TRACKING_DOMAIN}/products/${productId}`
      }
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getTierInfo = async (req, res) => {
  res.json({
    success: true,
    data: TIER_RULES
  });
};