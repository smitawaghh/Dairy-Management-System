import { useEffect, useState } from 'react';
import { Milk, IndianRupee, Users, Wallet, AlertCircle } from 'lucide-react';

import StatCard from '../components/common/StatCard';
import EmptyState from '../components/common/EmptyState';
import { getDashboardSummary } from '../api/dashboardApi';
import { listMilkEntries } from '../api/milkEntryApi';
import { formatDate, formatDateTime, todayIso } from '../utils/formatDate';

/* Real dashboard, backed by GET /api/v1/dashboard/summary and
   GET /api/v1/milk-entries. Only fields the backend actually returns are
   shown — no invented per-day breakdown, top-farmer ranking, or alerts,
   since DashboardSummaryResponse doesn't carry that data. */

const inr = (value) => `₹${Number(value ?? 0).toLocaleString('en-IN')}`;
const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

function Panel({ title, subtitle, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <div className="panel-title">{title}</div>
          {subtitle && <div className="panel-subtitle">{subtitle}</div>}
        </div>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getDashboardSummary(todayIso()), listMilkEntries()])
      .then(([summaryData, entries]) => {
        setSummary(summaryData);
        setRecentEntries(entries.slice(-5).reverse());
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (error) {
    return (
      <section className="panel" style={{ padding: '56px 32px' }}>
        <EmptyState icon={AlertCircle} title="Couldn't load the dashboard" description={error} tone="error" />
      </section>
    );
  }

  return (
    <>
      <div style={{ margin: '-26px -30px 26px' }}>
        <div className="masthead">
          <div className="masthead-inner">
            <div className="masthead-main">
              <h1 className="masthead-title">Dashboard</h1>
              <p className="masthead-lede">
                {summary ? `Summary for ${formatDate(summary.date)}` : 'Loading today’s summary…'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="metric-grid" style={{ marginBottom: 20 }}>
        <StatCard
          label="Active farmers"
          value={loading ? '—' : summary.activeFarmers}
          unit={loading ? '' : `/ ${summary.totalFarmers}`}
          icon={Users}
          loading={loading}
          hint="active of total registered"
        />
        <StatCard
          label="Milk collected"
          value={loading ? '—' : Number(summary.milkQuantity ?? 0).toLocaleString('en-IN')}
          unit="L"
          icon={Milk}
          loading={loading}
          hint={loading ? '' : `${summary.milkEntryCount} entries today`}
        />
        <StatCard
          label="Milk value"
          value={loading ? '—' : inr(summary.milkValue)}
          icon={IndianRupee}
          loading={loading}
          hint="today's collection"
        />
        <StatCard
          label="Net amount today"
          value={loading ? '—' : inr(summary.dailyNetAmount)}
          icon={Wallet}
          tone={!loading && Number(summary.dailyNetAmount) < 0 ? 'debit' : 'credit'}
          loading={loading}
          hint="credits minus debits"
        />
      </div>

      <Panel title="Ledger position" subtitle="Today's credits, debits and running balance">
        <div className="split-row">
          <span className="split-dot" style={{ background: 'var(--clay-lo)' }} aria-hidden="true" />
          <span className="split-label">Credits today</span>
          <span className="split-value">{loading ? '—' : inr(summary.credits)}</span>
        </div>
        <div className="split-row">
          <span className="split-dot" style={{ background: 'var(--clay)' }} aria-hidden="true" />
          <span className="split-label">Debits today</span>
          <span className="split-value">{loading ? '—' : inr(summary.debits)}</span>
        </div>
        <div className="split-row">
          <span className="split-dot" style={{ background: 'var(--clay-mid)' }} aria-hidden="true" />
          <span className="split-label">Overall ledger balance</span>
          <span className="split-value">{loading ? '—' : inr(summary.overallLedgerBalance)}</span>
        </div>
      </Panel>

      <section className="panel" style={{ marginTop: 20 }}>
        <div className="panel-head">
          <div>
            <div className="panel-title">Recent collection entries</div>
            <div className="panel-subtitle">Latest postings across both shifts</div>
          </div>
        </div>

        {!loading && recentEntries.length === 0 ? (
          <EmptyState icon={Milk} title="No milk entries yet" description="Entries will appear here once collection starts." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Farmer</th>
                  <th scope="col">Shift</th>
                  <th scope="col" className="num-col">Qty (L)</th>
                  <th scope="col" className="num-col">FAT / SNF</th>
                  <th scope="col" className="num-col">Amount</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {recentEntries.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className="cell-farmer">
                        <span className="avatar avatar-sm avatar-plain" aria-hidden="true">
                          {initials(row.farmerName)}
                        </span>
                        <span>
                          {row.farmerName} <span className="muted">{row.farmerCode}</span>
                        </span>
                      </span>
                    </td>
                    <td className="muted">{row.collectionShift}</td>
                    <td className="num-col">{row.quantity}</td>
                    <td className="num-col muted">{`${row.fat} / ${row.snf}`}</td>
                    <td className="amount-col">{inr(row.amount)}</td>
                    <td className="muted" style={{ textAlign: 'right' }}>{formatDateTime(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
