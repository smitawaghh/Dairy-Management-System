import api from './axios';

/* Replaces: src/api/farmerApi.js
   Backend: com.smita.dairy.farmer.FarmerController, base /farmers. */

export function listFarmers() {
  return api.get('/farmers').then((res) => res.data);
}

export function getFarmer(id) {
  return api.get(`/farmers/${id}`).then((res) => res.data);
}

/** @param {{farmerCode, fullName, mobile, village, address?, bankAccountNumber?, ifsc?, aadhaar?, remarks?}} payload */
export function createFarmer(payload) {
  return api.post('/farmers', payload).then((res) => res.data);
}

export function updateFarmer(id, payload) {
  return api.put(`/farmers/${id}`, payload).then((res) => res.data);
}

/** Soft-deactivates the farmer (sets active=false); backend has no hard delete. */
export function deactivateFarmer(id) {
  return api.delete(`/farmers/${id}`).then((res) => res.data);
}
