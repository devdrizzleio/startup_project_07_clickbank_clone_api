export const COMMISSION_TYPES = {
  FLAT: 'flat',
  PERCENTAGE: 'percentage',
  TIERED: 'tiered'
};

export const TIER_RULES = {
  BRONZE: { minSales: 0, rate: 0.20 },
  SILVER: { minSales: 50, rate: 0.25 },
  GOLD: { minSales: 200, rate: 0.30 },
  PLATINUM: { minSales: 500, rate: 0.35 }
};

export const PAYOUT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

export const SALE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REFUNDED: 'refunded',
  CHARGEBACK: 'chargeback',
  CANCELLED: 'cancelled'
};