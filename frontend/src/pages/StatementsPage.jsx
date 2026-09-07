import { useState, useEffect } from 'react';
import { FileText, Search } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as statementApi from '../api/statementApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

const inr = (value) => `₹${Number(value ?? 0).toLocaleString('en-IN')}`;

export default function StatementsPage() {
  const [farmers, setFarmers] = useState([]);
  const [farmersLoading, setFarmersLoading] = useState(true);

  const [farmerId, setFarmerId] = useState('');
  const [from, setFrom] = useState(todayIso());
  const [to, setTo] = useState(todayIso());

  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    farmerApi
      .listFarmers()
      .then(setFarmers)
      .catch(() => setFarmers([]))
      .finally(() => setFarmersLoading(false));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    if (!farmerId) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    statementApi
      .getFarmerStatement(farmerId, from, to)
      .then(setStatement)
      .catch((err) => {
        setError(err.message);
        setStatement(null);
      })
      .finally(() => setLoading(false));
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
      <PageHeader title="Statements" description="Computed credit/debit statement for a farmer over a date range." />

      <section className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-body">
          <form onSubmit={handleSearch} className="form-grid">
            <SelectField
              label="Farmer"
              value={farmerId}
              onChange={(e) => setFarmerId(e.target.value)}
              options={farmerOptions}
              placeholder={farmersLoading ? 'Loading farmers…' : 'Select a farmer'}
              disabled={farmersLoading}
              required
            />
            <DateField label="From" value={from} onChange={(e) => setFrom(e.target.value)} required />
            <DateField label="To" value={to} onChange={(e) => setTo(e.target.value)} required />
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={!farmerId || loading}>
                {loading ? <LoadingSpinner size="sm" inline /> : (
                  <>
                    <Search aria-hidden="true" />
                    View Statement
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {searched && !error && statement && (
        <div className="metric-grid" style={{ marginBottom: 20 }}>
          <StatCard label="Total credits" value={inr(statement.totalCredits)} loading={loading} />
          <StatCard label="Total debits" value={inr(statement.totalDebits)} loading={loading} />
          <StatCard label="Net amount" value={inr(statement.netAmount)} loading={loading} />
        </div>
      )}

      {searched && (
        <section className="panel">
          <DataTable
            columns={columns}
            rows={statement?.transactions || []}
            loading={loading}
            error={error}
            emptyIcon={FileText}
            emptyTitle="No transactions in this period"
            emptyDescription="Try a different farmer or date range."
          />
        </section>
      )}
    </>
  );
}
