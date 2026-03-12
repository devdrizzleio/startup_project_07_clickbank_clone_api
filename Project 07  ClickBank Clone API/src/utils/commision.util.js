export const formatCommission = (amount, type) => {
  if (type === 'percentage') {
    return `${amount}%`;
  }
  return `$${amount.toFixed(2)}`;
};

export const calculateTierProgress = (earnings) => {
  const tiers = [
    { name: 'BRONZE', threshold: 0 },
    { name: 'SILVER', threshold: 5000 },
    { name: 'GOLD', threshold: 20000 },
    { name: 'PLATINUM', threshold: 50000 }
  ];
  
  let currentTier = 'BRONZE';
  let nextTier = null;
  let progress = 100;
  
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (earnings >= tiers[i].threshold) {
      currentTier = tiers[i].name;
      if (i < tiers.length - 1) {
        nextTier = tiers[i + 1];
        progress = ((earnings - tiers[i].threshold) / 
                   (tiers[i + 1].threshold - tiers[i].threshold)) * 100;
      }
      break;
    }
  }
  
  return { currentTier, nextTier, progress };
};