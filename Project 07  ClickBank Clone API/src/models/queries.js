export const QUERIES = {
  // User queries
  CREATE_USER: `
    CREATE (u:User {
      id: $id,
      name: $name,
      email: $email,
      password: $password,
      role: $role,
      createdAt: datetime()
    }) RETURN u
  `,
  
  FIND_USER_BY_EMAIL: 'MATCH (u:User {email: $email}) RETURN u',
  FIND_USER_BY_ID: 'MATCH (u:User {id: $id}) RETURN u',
  
  // Affiliate profile
  CREATE_AFFILIATE: `
    CREATE (a:Affiliate {
      id: $id,
      userId: $userId,
      trackingId: $trackingId,
      commissionRate: $commissionRate,
      tier: $tier,
      totalEarned: 0,
      totalPaid: 0,
      clickCount: 0,
      conversionCount: 0,
      createdAt: datetime()
    })
    WITH a
    MATCH (u:User {id: $userId})
    CREATE (u)-[:HAS_AFFILIATE]->(a)
    RETURN a
  `,
  
  FIND_AFFILIATE_BY_USER: 'MATCH (u:User {id: $userId})-[:HAS_AFFILIATE]->(a:Affiliate) RETURN a',
  FIND_AFFILIATE_BY_TRACKING: 'MATCH (a:Affiliate {trackingId: $trackingId}) RETURN a',
  
  // Product queries
  CREATE_PRODUCT: `
    CREATE (p:Product {
      id: $id,
      vendorId: $vendorId,
      name: $name,
      description: $description,
      price: $price,
      commissionType: $commissionType,
      commissionValue: $commissionValue,
      baseCommissionRate: $baseCommissionRate,
      recurring: $recurring,
      recurringInterval: $recurringInterval,
      active: true,
      createdAt: datetime()
    })
    WITH p
    MATCH (v:User {id: $vendorId})
    CREATE (v)-[:SELLS]->(p)
    RETURN p
  `,
  
  FIND_PRODUCTS: 'MATCH (p:Product {active: true}) RETURN p ORDER BY p.createdAt DESC SKIP $skip LIMIT $limit',
  FIND_PRODUCT_BY_ID: 'MATCH (p:Product {id: $id}) RETURN p',
  FIND_PRODUCTS_BY_VENDOR: 'MATCH (v:User {id: $vendorId})-[:SELLS]->(p:Product) RETURN p',
  
  // Click tracking
  RECORD_CLICK: `
    MATCH (a:Affiliate {trackingId: $trackingId})
    SET a.clickCount = a.clickCount + 1
    CREATE (c:Click {
      id: $id,
      affiliateId: a.id,
      ip: $ip,
      userAgent: $userAgent,
      referrer: $referrer,
      createdAt: datetime()
    })
    CREATE (a)-[:HAS_CLICK]->(c)
    RETURN c
  `,
  
  // Sale tracking
  RECORD_SALE: `
    MATCH (a:Affiliate {trackingId: $trackingId})
    MATCH (p:Product {id: $productId})
    SET a.conversionCount = a.conversionCount + 1
    CREATE (s:Sale {
      id: $id,
      affiliateId: a.id,
      productId: p.id,
      vendorId: p.vendorId,
      amount: $amount,
      commission: $commission,
      status: $status,
      idempotencyKey: $idempotencyKey,
      createdAt: datetime()
    })
    CREATE (a)-[:GENERATES]->(s)
    CREATE (s)-[:FOR_PRODUCT]->(p)
    RETURN s
  `,
  
  FIND_SALE_BY_IDEMPOTENCY: 'MATCH (s:Sale {idempotencyKey: $key}) RETURN s',
  
  FIND_AFFILIATE_SALES: `
    MATCH (a:Affiliate {id: $affiliateId})-[:GENERATES]->(s:Sale)
    RETURN s ORDER BY s.createdAt DESC
  `,
  
  FIND_VENDOR_SALES: `
    MATCH (p:Product {vendorId: $vendorId})<-[:FOR_PRODUCT]-(s:Sale)
    RETURN s, p.name as productName ORDER BY s.createdAt DESC
  `,
  
  // Payout queries
  CREATE_PAYOUT: `
    MATCH (a:Affiliate {id: $affiliateId})
    CREATE (p:Payout {
      id: $id,
      affiliateId: a.id,
      amount: $amount,
      status: $status,
      period: $period,
      paymentMethod: $paymentMethod,
      paymentDetails: $paymentDetails,
      processedAt: $processedAt,
      createdAt: datetime()
    })
    CREATE (a)-[:RECEIVES]->(p)
    RETURN p
  `,
  
  FIND_PENDING_PAYOUTS: `
    MATCH (p:Payout {status: 'pending'})
    RETURN p ORDER BY p.createdAt
  `,
  
  FIND_AFFILIATE_PAYOUTS: 'MATCH (a:Affiliate {id: $affiliateId})-[:RECEIVES]->(p:Payout) RETURN p ORDER BY p.createdAt DESC',
  
  // Analytics
  GET_AFFILIATE_STATS: `
    MATCH (a:Affiliate {id: $affiliateId})
    OPTIONAL MATCH (a)-[:GENERATES]->(s:Sale)
    WHERE s.status IN ['approved', 'pending']
    RETURN a.clickCount as clicks,
           a.conversionCount as conversions,
           count(s) as totalSales,
           sum(s.commission) as totalCommission,
           a.totalEarned as lifetimeEarned,
           a.totalPaid as totalPaid
  `,
  
  GET_VENDOR_STATS: `
    MATCH (v:User {id: $vendorId})-[:SELLS]->(p:Product)
    OPTIONAL MATCH (p)<-[:FOR_PRODUCT]-(s:Sale)
    WHERE s.status IN ['approved', 'pending']
    RETURN count(DISTINCT p) as productCount,
           count(s) as totalSales,
           sum(s.amount) as revenue,
           sum(s.commission) as totalCommissions
  `,
  
  // Update affiliate earnings
  UPDATE_AFFILIATE_EARNINGS: `
    MATCH (a:Affiliate {id: $affiliateId})
    SET a.totalEarned = a.totalEarned + $amount
    RETURN a
  `
};