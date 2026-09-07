import api from './axios';

/* Replaces: src/api/settlementApi.js
   Backend: com.smita.dairy.settlement.SettlementController, base /settlements.
   No date-range/update/delete endpoints — a settlement is immutable once
   FINALIZED (the only status value the backend ever sets). */

export function listSettlements() {
  return api.get('/settlements').then((res) => res.data);
}

export function getSettlement(id) {
  return api.get(`/settlements/${id}`).then((res) => res.data);
}

export function listSettlementsByFarmer(farmerId) {
  return api.get(`/settlements/farmer/${farmerId}`).then((res) => res.data);
}

/** @param {{farmerId, periodFrom, periodTo, remarks?}} payload
 *  Server computes totalCredits/totalDebits/netAmount from the ledger for the period. */
export function createSettlement(payload) {
  return api.post('/settlements', payload).then((res) => res.data);
}
