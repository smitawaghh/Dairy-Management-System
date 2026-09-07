import api from './axios';

/* Replaces: src/api/dashboardApi.js
   Backend: com.smita.dairy.dashboard.DashboardController, base /dashboard. */

/** date: "YYYY-MM-DD", optional — backend defaults to today when omitted. */
export function getDashboardSummary(date) {
  return api.get('/dashboard/summary', { params: date ? { date } : {} }).then((res) => res.data);
}
