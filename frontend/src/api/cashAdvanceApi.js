import api from './axios';

/* Replaces: src/api/cashAdvanceApi.js
   Backend: com.smita.dairy.cashadvance.CashAdvanceController, base /cash-advances. */

export function listCashAdvances() {
  return api.get('/cash-advances').then((res) => res.data);
}

export function getCashAdvance(id) {
  return api.get(`/cash-advances/${id}`).then((res) => res.data);
}

export function listCashAdvancesByFarmer(farmerId) {
  return api.get(`/cash-advances/farmer/${farmerId}`).then((res) => res.data);
}

/** from/to as "YYYY-MM-DD". */
export function listCashAdvancesInRange(from, to) {
  return api.get('/cash-advances/date-range', { params: { from, to } }).then((res) => res.data);
}

/** @param {{farmerId, advanceDate, amount, remarks?}} payload */
export function createCashAdvance(payload) {
  return api.post('/cash-advances', payload).then((res) => res.data);
}
