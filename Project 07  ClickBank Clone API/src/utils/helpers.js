export const calculateConversionRate = (clicks, sales) => {
  if (!clicks || clicks === 0) return 0;
  return ((sales / clicks) * 100).toFixed(2);
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const generateIdempotencyKey = () => {
  return `sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const calculateEarnings = (sales) => {
  return sales.reduce((sum, sale) => sum + (sale.commission || 0), 0);
};