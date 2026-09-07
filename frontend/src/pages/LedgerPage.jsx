import { useEffect, useState } from 'react';
import { BookOpen, Wallet } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatCard from '../components/common/StatCard';
import SelectField from '../components/forms/SelectField';
import * as ledgerApi from '../api/ledgerApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate } from '../utils/formatDate';

/* Read-only — ledger entries are posted internally by milk-entry, cash-advance,
   feed-sale and payment services, never created directly from the frontend. */

const inr = (value) => `₹${Number(value ?? 0).toLocaleString('en-IN')}`;

export default function LedgerPage() {
  const [farmers, setFarmers] = useState([]);
  const [farmersLoading, setFarmersLoading] = useState(true);
  const [farmerId, setFarmerId] = useState('');

  const [entries, setEntries] = useState([]);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    farmerApi
      .listFarmers()
      .then(setFarmers)
      .catch(() => setFarmers([]))
      .finally(() => setFarmersLoading(false));
  }, []);

  useEffect(() => {
    if (!farmerId) return undefined;

    // Guards against switching farmers before the previous request settles —
    // without this, an earlier farmer's slower response can arrive after a
    // later one and overwrite it with stale data.
    let cancelled = false;

    Promise.all([ledgerApi.listLedgerByFarmer(farmerId), ledgerApi.getFarmerBalance(farmerId)])
      .then(([ledgerEntries, farmerBalance]) => {
        if (cancelled) return;
        setEntries(ledgerEntries);
        setBalance(farmerBalance);
        setError(null);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [farmerId]);

  const handleFarmerChange = (event) => {
    const id = event.target.value;
    setFarmerId(id);
    setEntries([]);
    setBalance(null);
    setError(null);
    setLoading(!!id);
  };

  const columns = [
    { key: 'transactionDate', header: 'Date', render: (e) => formatDate(e.transactionDate) },
    {
      key: 'entryType',
      header: 'Type',
      render: (e) => (
        <span className={`badge ${e.entryType === 'CREDIT' ? 'badge-success' : 'badge-neutral'}`}>{e.entryType}</span>
      ),
    },
    { key: 'transactionType', header: 'Source' },
    { key: 'description', header: 'Description', render: (e) => e.description || '—' },
    { key: 'amount', header: 'Amount', align: 'right', render: (e) => inr(e.amount) },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader title="Ledger" description="Farmer-wise credit and debit transaction history." />

      <section className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-body">
          <div className="form-grid">
            <SelectField
              label="Farmer"
              value={farmerId}
              onChange={handleFarmerChange}
              options={farmerOptions}
              placeholder={farmersLoading ? 'Loading farmers…' : 'Select a farmer to view their ledger'}
              disabled={farmersLoading}
            />
          </div>
        </div>
      </section>

      {farmerId && balance !== null && (
        <div className="metric-grid" style={{ marginBottom: 20 }}>
          <StatCard label="Current balance" value={inr(balance)} icon={Wallet} loading={loading} />
        </div>
      )}

      <section className="panel">
        <DataTable
          columns={columns}
          rows={entries}
          loading={loading}
          error={error}
          emptyIcon={BookOpen}
          emptyTitle={farmerId ? 'No ledger entries yet' : 'Select a farmer'}
          emptyDescription={
            farmerId
              ? 'Entries appear here once milk collections, advances, feed sales or payments are recorded.'
              : 'Choose a farmer above to view their ledger transactions.'
          }
        />
      </section>
    </>
  );
}
