import { v4 as uuidv4 } from 'uuid';
import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';

export const trackingService = {
  async recordClick(trackingId, ip, userAgent, referrer) {
    const session = getDriver().session();
    try {
      const result = await session.run(QUERIES.RECORD_CLICK, {
        id: uuidv4(),
        trackingId,
        ip,
        userAgent,
        referrer: referrer || ''
      });
      return result.records[0]?.get('c').properties;
    } finally {
      await session.close();
    }
  },
  
  async getClickStats(affiliateId) {
    const session = getDriver().session();
    try {
      const result = await session.run(
        `MATCH (a:Affiliate {id: $affiliateId})-[:HAS_CLICK]->(c:Click)
         RETURN count(c) as total,
                count(DISTINCT c.ip) as uniqueIps,
                date(c.createdAt) as date
         ORDER BY date DESC
         LIMIT 30`,
        { affiliateId }
      );
      
      return result.records.map(r => ({
        date: r.get('date'),
        total: r.get('total').toNumber(),
        unique: r.get('uniqueIps').toNumber()
      }));
    } finally {
      await session.close();
    }
  }
};