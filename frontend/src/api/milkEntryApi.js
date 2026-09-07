import api from './axios';

/* Replaces: src/api/milkEntryApi.js
   Backend: com.smita.dairy.milkentry.MilkEntryController, base /milk-entries. */

export function listMilkEntries() {
  return api.get('/milk-entries').then((res) => res.data);
}

export function getMilkEntry(id) {
  return api.get(`/milk-entries/${id}`).then((res) => res.data);
}

export function listMilkEntriesByFarmer(farmerId) {
  return api.get(`/milk-entries/farmer/${farmerId}`).then((res) => res.data);
}

/** from/to as "YYYY-MM-DD". */
export function listMilkEntriesInRange(from, to) {
  return api.get('/milk-entries/range', { params: { from, to } }).then((res) => res.data);
}

/** @param {{farmerId, collectionDate, collectionShift, milkType, quantity, fat, snf, remarks?}} payload
 *  Server computes fatRate/snfRate/ratePerLitre/amount from the applicable rate card. */
export function createMilkEntry(payload) {
  return api.post('/milk-entries', payload).then((res) => res.data);
}
