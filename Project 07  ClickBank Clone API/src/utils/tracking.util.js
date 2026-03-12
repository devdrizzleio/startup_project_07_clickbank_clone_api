import { nanoid } from 'nanoid';

export const generateTrackingId = () => {
  return nanoid(10);
};

export const generateAffiliateLink = (baseUrl, trackingId, productId) => {
  const url = new URL(baseUrl);
  url.pathname = `/track/${trackingId}`;
  if (productId) {
    url.searchParams.set('product', productId);
  }
  return url.toString();
};

export const parseTrackingId = (path) => {
  const match = path.match(/\/track\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
};