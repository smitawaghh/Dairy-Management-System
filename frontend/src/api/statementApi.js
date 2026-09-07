import api from './axios';

/* Replaces: src/api/statementApi.js
   Backend: com.smita.dairy.statement.StatementController, base /statements.
   Read-only — a statement is a computed view (credits/debits/net + the
   ledger transactions for the period), not a persisted record. */

/** from/to as "YYYY-MM-DD". */
export function getFarmerStatement(farmerId, from, to) {
  return api.get(`/statements/farmer/${farmerId}`, { params: { from, to } }).then((res) => res.data);
}
