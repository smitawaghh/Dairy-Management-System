import api from './axios';

/* Replaces: src/api/paymentApi.js
   Backend: com.smita.dairy.payment.PaymentController, base /payments.
   No date-range endpoint exists here. */

export const PAYMENT_MODES = ['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE'];

export function listPayments() {
  return api.get('/payments').then((res) => res.data);
}

export function getPayment(id) {
  return api.get(`/payments/${id}`).then((res) => res.data);
}

export function listPaymentsByFarmer(farmerId) {
  return api.get(`/payments/farmer/${farmerId}`).then((res) => res.data);
}

/** @param {{farmerId, paymentDate, amount, paymentMode, referenceNumber?, remarks?}} payload
 *  Creates a matching ledger DEBIT automatically on the backend. */
export function createPayment(payload) {
  return api.post('/payments', payload).then((res) => res.data);
}
