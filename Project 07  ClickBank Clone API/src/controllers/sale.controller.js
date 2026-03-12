import { v4 as uuidv4 } from 'uuid';
import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';
import { commissionService } from '../services/commission.service.js';
import { SALE_STATUS } from '../constants/commission-types.js';

export const recordSale = async (req, res, next) => {
  const session = getDriver().session();
  const tx = await session.beginTransaction();
  
  try {
    const { trackingId, productId, amount, idempotencyKey } = req.body;
    
    // Check idempotency
    const existing = await tx.run(QUERIES.FIND_SALE_BY_IDEMPOTENCY, {
      key: idempotencyKey
    });
    
    if (existing.records.length) {
      await tx.rollback();
      return res.json({
        success: true,
        data: existing.records[0].get('s').properties,
        note: 'Already processed'
      });
    }
    
    // Get affiliate
    const affiliateResult = await tx.run(QUERIES.FIND_AFFILIATE_BY_TRACKING, {
      trackingId
    });
    
    if (!affiliateResult.records.length) {
      await tx.rollback();
      return res.status(404).json({ error: 'Invalid tracking ID' });
    }
    
    const affiliate = affiliateResult.records[0].get('a').properties;
    
    // Get product
    const productResult = await tx.run(QUERIES.FIND_PRODUCT_BY_ID, {
      id: productId
    });
    
    if (!productResult.records.length) {
      await tx.rollback();
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const product = productResult.records[0].get('p').properties;
    
    // Calculate commission
    const commission = await commissionService.calculateCommission(
      amount,
      product,
      affiliate
    );
    
    // Record sale
    const saleResult = await tx.run(QUERIES.RECORD_SALE, {
      id: uuidv4(),
      trackingId,
      productId,
      amount,
      commission,
      status: SALE_STATUS.PENDING,
      idempotencyKey
    });
    
    // Update affiliate earnings
    await tx.run(QUERIES.UPDATE_AFFILIATE_EARNINGS, {
      affiliateId: affiliate.id,
      amount: commission
    });
    
    await tx.commit();
    
    res.status(201).json({
      success: true,
      data: saleResult.records[0].get('s').properties
    });
  } catch (error) {
    await tx.rollback();
    next(error);
  } finally {
    await session.close();
  }
};

export const updateSaleStatus = async (req, res, next) => {
  const session = getDriver().session();
  const tx = await session.beginTransaction();
  
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Get current sale
    const saleResult = await tx.run(
      'MATCH (s:Sale {id: $id}) RETURN s',
      { id }
    );
    
    if (!saleResult.records.length) {
      await tx.rollback();
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    const sale = saleResult.records[0].get('s').properties;
    
    // If refunded or cancelled, adjust affiliate earnings
    if (status === SALE_STATUS.REFUNDED || status === SALE_STATUS.CANCELLED) {
      await tx.run(
        `MATCH (a:Affiliate {id: $affiliateId})
         SET a.totalEarned = a.totalEarned - $commission`,
        { affiliateId: sale.affiliateId, commission: sale.commission }
      );
    }
    
    // Update sale status
    const updateResult = await tx.run(
      `MATCH (s:Sale {id: $id})
       SET s.status = $status,
           s.updatedAt = datetime()
       RETURN s`,
      { id, status }
    );
    
    await tx.commit();
    
    res.json({
      success: true,
      data: updateResult.records[0].get('s').properties
    });
  } catch (error) {
    await tx.rollback();
    next(error);
  } finally {
    await session.close();
  }
};

export const getVendorSales = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(QUERIES.FIND_VENDOR_SALES, {
      vendorId: req.user.id
    });
    
    const sales = result.records.map(r => ({
      sale: r.get('s').properties,
      productName: r.get('productName')
    }));
    
    res.json({ success: true, data: sales });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};