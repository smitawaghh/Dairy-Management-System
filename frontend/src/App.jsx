/* Replaces: src/App.jsx */

import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import useAuth from './hooks/useAuth';
import ProtectedRoute from './routes/ProtectedRoute';
import { LanguageProvider } from './i18n/LanguageContext';

import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import FarmersPage from './pages/FarmersPage';
import FarmerDetailsPage from './pages/FarmerDetailsPage';
import MilkCollectionPage from './pages/MilkCollectionPage';
import RateCardsPage from './pages/RateCardsPage';
import LedgerPage from './pages/LedgerPage';
import PaymentsPage from './pages/PaymentsPage';
import SettlementsPage from './pages/SettlementsPage';
import CashAdvancesPage from './pages/CashAdvancesPage';
import FeedSalesPage from './pages/FeedSalesPage';
import StatementsPage from './pages/StatementsPage';

/* Keyed by :id so navigating between two farmers' detail pages fully remounts
   the component instead of re-running its data effect on an id change —
   every field then starts from its true initial state (loading=true,
   error=null) with no synchronous reset needed inside the effect. */
function FarmerDetailsRoute() {
  const { id } = useParams();
  return <FarmerDetailsPage key={id} />;
}

function Shell() {
  const { user, logout } = useAuth();

  return <AppLayout user={{ name: user.username, role: user.role }} onLogout={logout} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Shell />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />

                <Route path="/farmers" element={<FarmersPage />} />
                <Route path="/farmers/:id" element={<FarmerDetailsRoute />} />

                <Route path="/milk-collection" element={<MilkCollectionPage />} />
                <Route path="/ledger" element={<LedgerPage />} />
                <Route path="/statements" element={<StatementsPage />} />
                <Route path="/cash-advances" element={<CashAdvancesPage />} />
                <Route path="/feed-sales" element={<FeedSalesPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/settlements" element={<SettlementsPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['ADMIN']} />}>
                <Route element={<Shell />}>
                  <Route path="/rate-cards" element={<RateCardsPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}