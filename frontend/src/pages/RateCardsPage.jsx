import { useEffect, useState } from 'react';
import { Plus, Receipt } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as rateCardApi from '../api/rateCardApi';
import { formatDate, todayIso } from '../utils/formatDate';

/* ADMIN-only page — route is already gated by ProtectedRoute roles=['ADMIN']
   in App.jsx, and the backend rejects an OPERATOR token with 403 regardless. */

const EMPTY_FORM = {
  milkType: 'COW',
  fatRate: '',
  snfRate: '',
  effectiveFrom: todayIso(),
  effectiveTo: '',
  remarks: '',
};

function toPayload(form) {
  return {
    milkType: form.milkType,
    fatRate: Number(form.fatRate),
    snfRate: Number(form.snfRate),
    effectiveFrom: form.effectiveFrom,
    effectiveTo: form.effectiveTo || null,
    remarks: form.remarks || null,
  };
}

export default function RateCardsPage() {
  const [rateCards, setRateCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    rateCardApi
      .listRateCards()
      .then((data) => {
        setRateCards(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  const reload = () => {
    setLoading(true);
    setError(null);
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    try {
      await rateCardApi.createRateCard(toPayload(form));
      setModalOpen(false);
      reload();
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      else setFieldErrors({ milkType: err.message });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'milkType', header: 'Milk type' },
    { key: 'fatRate', header: 'FAT rate', align: 'right', render: (r) => `₹${r.fatRate}` },
    { key: 'snfRate', header: 'SNF rate', align: 'right', render: (r) => `₹${r.snfRate}` },
    { key: 'effectiveFrom', header: 'Effective from', render: (r) => formatDate(r.effectiveFrom) },
    { key: 'effectiveTo', header: 'Effective to', render: (r) => (r.effectiveTo ? formatDate(r.effectiveTo) : '—') },
    { key: 'remarks', header: 'Remarks', render: (r) => r.remarks || '—' },
  ];

  return (
    <>
      <PageHeader
        title="Rate Cards"
        description="FAT/SNF pricing slabs used to price milk collection entries."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate}>
            <Plus aria-hidden="true" />
            Add Rate Card
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rateCards}
          loading={loading}
          error={error}
          emptyIcon={Receipt}
          emptyTitle="No rate cards yet"
          emptyDescription="Add a rate card so milk entries can be priced."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add Rate Card
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add Rate Card"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="rate-card-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Add Rate Card'}
            </button>
          </>
        }
      >
        <form id="rate-card-form" onSubmit={handleSave}>
          <div className="form-grid">
            <SelectField
              label="Milk type"
              value={form.milkType}
              onChange={set('milkType')}
              error={fieldErrors.milkType}
              options={['COW', 'BUFFALO']}
              required
            />
            <InputField
              label="FAT rate (₹ per %)"
              type="number"
              step="0.01"
              min="0"
              value={form.fatRate}
              onChange={set('fatRate')}
              error={fieldErrors.fatRate}
              required
            />
            <InputField
              label="SNF rate (₹ per %)"
              type="number"
              step="0.01"
              min="0"
              value={form.snfRate}
              onChange={set('snfRate')}
              error={fieldErrors.snfRate}
              required
            />
            <DateField
              label="Effective from"
              value={form.effectiveFrom}
              onChange={set('effectiveFrom')}
              error={fieldErrors.effectiveFrom}
              required
            />
            <DateField
              label="Effective to"
              value={form.effectiveTo}
              onChange={set('effectiveTo')}
              error={fieldErrors.effectiveTo}
              hint="Optional — leave blank if still active"
            />
            <InputField
              label="Remarks"
              className="field-span-2"
              value={form.remarks}
              onChange={set('remarks')}
              error={fieldErrors.remarks}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
