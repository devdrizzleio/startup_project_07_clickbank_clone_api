import { COMMISSION_TYPES, TIER_RULES } from '../constants/commission-types.js';

export const commissionService = {
  async calculateCommission(amount, product, affiliate) {
    let commission = 0;
    
    switch (product.commissionType) {
      case COMMISSION_TYPES.FLAT:
        commission = product.commissionValue;
        break;
        
      case COMMISSION_TYPES.PERCENTAGE:
        commission = amount * (product.commissionValue / 100);
        break;
        
      case COMMISSION_TYPES.TIERED:
        // Get affiliate's tier rate
        const tier = TIER_RULES[affiliate.tier] || TIER_RULES.BRONZE;
        commission = amount * tier.rate;
        break;
        
      default:
        commission = amount * (product.baseCommissionRate || 0.30);
    }
    
    // Round to 2 decimal places
    return Math.round(commission * 100) / 100;
  },
  
  async updateAffiliateTier(affiliate) {
    let newTier = 'BRONZE';
    
    if (affiliate.totalEarned >= TIER_RULES.PLATINUM.minSales) {
      newTier = 'PLATINUM';
    } else if (affiliate.totalEarned >= TIER_RULES.GOLD.minSales) {
      newTier = 'GOLD';
    } else if (affiliate.totalEarned >= TIER_RULES.SILVER.minSales) {
      newTier = 'SILVER';
    }
    
    return newTier;
  }
};