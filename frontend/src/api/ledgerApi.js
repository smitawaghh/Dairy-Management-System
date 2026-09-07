import api from './axios';

/* Replaces: src/api/ledgerApi.js
   Backend: com.smita.dairy.ledger.LedgerController, base /ledger.
   Read-only — entries are created internally by milk-entry/cash-advance/
   feed-sale/payment services, never posted directly from the frontend. */

export function getLedgerEntry(id) {
  return api.get(`/ledger/${id}`).then((res) => res.data);
}

export function listLedgerByFarmer(farmerId) {
  return api.get(`/ledger/farmer/${farmerId}`).then((res) => res.data);
}

/** from/to as "YYYY-MM-DD". */
export function listLedgerByFarmerInRange(farmerId, from, to) {
  return api
    .get(`/ledger/farmer/${farmerId}/range`, { params: { from, to } })
    .then((res) => res.data);
}

/** @returns {Promise<number>} raw balance, not wrapped in an object. */
export function getFarmerBalance(farmerId) {
  return api.get(`/ledger/farmer/${farmerId}/balance`).then((res) => res.data);
}
