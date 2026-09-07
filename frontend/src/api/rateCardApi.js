import api from './axios';

/* Replaces: src/api/rateCardApi.js
   Backend: com.smita.dairy.ratecard.RateCardController, base /rate-cards.
   ADMIN-only at the security-filter level — the backend itself rejects an
   OPERATOR token with 403, this module doesn't need to re-check the role. */

export function listRateCards() {
  return api.get('/rate-cards').then((res) => res.data);
}

export function getRateCard(id) {
  return api.get(`/rate-cards/${id}`).then((res) => res.data);
}

/** milkType: "COW"|"BUFFALO", date: "YYYY-MM-DD". */
export function getApplicableRateCard(milkType, date) {
  return api.get('/rate-cards/applicable', { params: { milkType, date } }).then((res) => res.data);
}

/** @param {{milkType, fatRate, snfRate, effectiveFrom, effectiveTo?, remarks?}} payload */
export function createRateCard(payload) {
  return api.post('/rate-cards', payload).then((res) => res.data);
}
