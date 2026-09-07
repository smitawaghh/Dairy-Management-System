import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Landmark, Milk, BookOpen } from 'lucide-react';

import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import * as farmerApi from '../api/farmerApi';
import * as ledgerApi from '../api/ledgerApi';
import * as milkEntryApi from '../api/milkEntryApi';
import { formatDate } from '../utils/formatDate';
import { formatCurrency, formatNumber } from '../utils/formatCurrency';
import useTranslation from '../hooks/useTranslation';

/* Replaces: src/pages/FarmerDetailsPage.jsx */

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

const LEDGER_BADGE = { CREDIT: 'badge-success', DEBIT: 'badge-danger' };

export default function FarmerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [farmer, setFarmer] = useState(null);
  const [balance, setBalance] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [milkEntries, setMilkEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      farmerApi.getFarmer(id),
      ledgerApi.getFarmerBalance(id),
      ledgerApi.listLedgerByFarmer(id),
      milkEntryApi.listMilkEntriesByFarmer(id),
    ])
      .then(([farmerRes, balanceRes, ledgerRes, milkRes]) => {
        if (cancelled) return;
        setFarmer(farmerRes);
        setBalance(balanceRes);
        setLedger(ledgerRes.sort((a, b) => b.id - a.id));
        setMilkEntries(milkRes.sort((a, b) => b.id - a.id));
        setError(null);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <LoadingSpinner label={t('common.loading')} />;

  if (error || !farmer) {
    return (
      <EmptyState
        tone="error"
        title={t('farmerDetails.loadError')}
        description={error || t('farmerDetails.notFound')}
        action={
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => navigate('/farmers')}>
            {t('farmerDetails.back')}
          </button>
        }
      />
    );
  }

  const ledgerColumns = [
    { key: 'transactionDate', header: t('common.date'), render: (r) => formatDate(r.transactionDate) },
    { key: 'transactionType', header: t('farmerDetails.col.type'), render: (r) => r.transactionType.replace('_', ' ') },
    { key: 'description', header: t('farmerDetails.col.description') },
    {
      key: 'entryType',
      header: t('farmerDetails.col.entry'),
      render: (r) => <span className={`badge ${LEDGER_BADGE[r.entryType]}`}>{r.entryType}</span>,
    },
    { key: 'amount', header: t('common.amount'), align: 'right', render: (r) => formatCurrency(r.amount) },
  ];

  const milkColumns = [
    { key: 'collectionDate', header: t('common.date'), render: (r) => formatDate(r.collectionDate) },
    { key: 'collectionShift', header: t('farmerDetails.col.shift') },
    { key: 'milkType', header: t('farmerDetails.col.milkType') },
    { key: 'quantity', header: t('farmerDetails.col.quantity'), align: 'right', render: (r) => formatNumber(r.quantity) },
    {
      key: 'fatsnf',
      header: t('farmerDetails.col.fatSnf'),
      align: 'right',
      render: (r) => `${formatNumber(r.fat, 1)} / ${formatNumber(r.snf, 1)}`,
    },
    { key: 'amount', header: t('common.amount'), align: 'right', render: (r) => formatCurrency(r.amount) },
  ];

  return (
    <>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => navigate('/farmers')} style={{ marginBottom: 16 }}>
        <ArrowLeft aria-hidden="true" />
        {t('farmerDetails.back')}
      </button>

      <section className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-body" style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="avatar avatar-lg" style={{ width: 56, height: 56, fontSize: 18 }} aria-hidden="true">
            {initials(farmer.fullName)}
          </span>

          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>{farmer.fullName}</h1>
              <span className="muted">{farmer.farmerCode}</span>
              <span className={`badge ${farmer.active ? 'badge-success' : 'badge-neutral'}`}>
                {farmer.active ? t('common.active') : t('common.inactive')}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 8, fontSize: 13, color: 'var(--ink-3)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Phone width={14} height={14} aria-hidden="true" />
                {farmer.mobile}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin width={14} height={14} aria-hidden="true" />
                {farmer.village}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Landmark width={14} height={14} aria-hidden="true" />
                {t('farmerDetails.registered', { date: formatDate(farmer.registeredAt) })}
              </span>
            </div>
          </div>

          <div className="metric" style={{ minWidth: 180 }}>
            <div className="metric-label">{t('farmerDetails.ledgerBalance')}</div>
            <div className="metric-value">{formatCurrency(balance)}</div>
            <div className="metric-foot">
              <span className="metric-hint">{t('farmerDetails.balanceHint')}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="split-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)', marginBottom: 20 }}>
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">
                <Milk width={16} height={16} style={{ display: 'inline', marginRight: 8, verticalAlign: -3 }} aria-hidden="true" />
                {t('farmerDetails.milkTitle')}
              </div>
              <div className="panel-subtitle">{t('farmerDetails.milkSubtitle')}</div>
            </div>
          </div>
          <DataTable
            columns={milkColumns}
            rows={milkEntries.slice(0, 10)}
            emptyIcon={Milk}
            emptyTitle={t('farmerDetails.milkEmpty')}
          />
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-title">
              <BookOpen width={16} height={16} style={{ display: 'inline', marginRight: 8, verticalAlign: -3 }} aria-hidden="true" />
              {t('farmerDetails.ledgerTitle')}
            </div>
            <div className="panel-subtitle">{t('farmerDetails.ledgerSubtitle')}</div>
          </div>
        </div>
        <DataTable
          columns={ledgerColumns}
          rows={ledger.slice(0, 15)}
          emptyIcon={BookOpen}
          emptyTitle={t('farmerDetails.ledgerEmpty')}
        />
        {ledger.length > 0 && (
          <div className="table-foot">
            <span>{t('farmerDetails.showing', { shown: Math.min(15, ledger.length), total: ledger.length })}</span>
          </div>
        )}
      </section>
    </>
  );
}
