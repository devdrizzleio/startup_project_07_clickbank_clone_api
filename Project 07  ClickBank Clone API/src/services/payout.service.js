import { v4 as uuidv4 } from 'uuid';
import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';
import { PAYOUT_STATUS } from '../constants/commission-types.js';

export const payoutService = {
  async createPayout(data) {
    const session = getDriver().session();
    try {
      const result = await session.run(QUERIES.CREATE_PAYOUT, {
        id: uuidv4(),
        ...data,
        status: PAYOUT_STATUS.PENDING,
        processedAt: null
      });
      return result.records[0].get('p').properties;
    } finally {
      await session.close();
    }
  },
  
  async calculateAvailableBalance(affiliateId) {
    const session = getDriver().session();
    try {
      const result = await session.run(
        `MATCH (a:Affiliate {id: $affiliateId})
         OPTIONAL MATCH (a)-[:GENERATES]->(s:Sale)
         WHERE s.status = 'approved'
         RETURN sum(s.commission) as earned,
                a.totalPaid as paid`,
        { affiliateId }
      );
      
      const earned = result.records[0].get('earned')?.toNumber() || 0;
      const paid = result.records[0].get('paid')?.toNumber() || 0;
      
      return earned - paid;
    } finally {
      await session.close();
    }
  }
};