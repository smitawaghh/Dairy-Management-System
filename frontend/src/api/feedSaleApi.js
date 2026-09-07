import api from './axios';

/* Replaces: src/api/feedSaleApi.js
   Backend: com.smita.dairy.feedsale.FeedSaleController, base /feed-sales.
   No date-range endpoint exists here (unlike cash advances/milk entries). */

export function listFeedSales() {
  return api.get('/feed-sales').then((res) => res.data);
}

export function getFeedSale(id) {
  return api.get(`/feed-sales/${id}`).then((res) => res.data);
}

export function listFeedSalesByFarmer(farmerId) {
  return api.get(`/feed-sales/farmer/${farmerId}`).then((res) => res.data);
}

/** @param {{farmerId, saleDate, feedName, quantity, unitPrice, remarks?}} payload
 *  Server computes totalAmount = quantity × unitPrice. */
export function createFeedSale(payload) {
  return api.post('/feed-sales', payload).then((res) => res.data);
}
