import { useEffect, useState } from 'react';
import { Plus, FileCheck2 } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import InputField from '../components/forms/InputField';
import * as settlementApi from '../api/settlementApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

/* No update/delete endpoints — a settlement is immutable once created
   (status is always FINALIZED, the only value the backend ever sets). */

const EMPTY_FORM = {
  farmerId: '',
  periodFrom: todayIso(),
  periodTo: todayIso(),
  remarks: '',
};

function toPayload(form) {
  return {
    farmerId: Number(form.farmerId),
    periodFrom: form.periodFrom,
    periodTo: form.periodTo,
    remarks: form.remarks || null,
  };
}

export default function SettlementsPage() {
  const [settlements, setSettlements] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([settlementApi.listSettlements(), farmerApi.listFarmers()])
      .then(([settlementList, farmerList]) => {
        setSettlements(settlementList);
        setFarmers(farmerList.filter((f) => f.active));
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
      await settlementApi.createSettlement(toPayload(form));
      setModalOpen(false);
      reload();
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      else setFieldErrors({ farmerId: err.message });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'farmer',
      header: 'Farmer',
      render: (s) => (
        <span>
          {s.farmerName} <span className="muted">{s.farmerCode}</span>
        </span>
      ),
    },
    { key: 'periodFrom', header: 'Period from', render: (s) => formatDate(s.periodFrom) },
    { key: 'periodTo', header: 'Period to', render: (s) => formatDate(s.periodTo) },
    { key: 'totalCredits', header: 'Credits', align: 'right', render: (s) => `₹${Number(s.totalCredits).toLocaleString('en-IN')}` },
    { key: 'totalDebits', header: 'Debits', align: 'right', render: (s) => `₹${Number(s.totalDebits).toLocaleString('en-IN')}` },
    { key: 'netAmount', header: 'Net amount', align: 'right', render: (s) => `₹${Number(s.netAmount).toLocaleString('en-IN')}` },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <span className="badge badge-success">{s.status}</span>,
    },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader
        title="Settlements"
        description="Finalized settlement statements, computed from the farmer's ledger for a period."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate} disabled={farmers.length === 0 && !loading}>
            <Plus aria-hidden="true" />
            New Settlement
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={settlements}
          loading={loading}
          error={error}
          emptyIcon={FileCheck2}
          emptyTitle="No settlements yet"
          emptyDescription="Create a settlement for a farmer's collection period."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              New Settlement
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="New Settlement"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="settlement-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Create Settlement'}
            </button>
          </>
        }
      >
        <form id="settlement-form" onSubmit={handleSave}>
          <div className="form-grid">
            <SelectField
              label="Farmer"
              value={form.farmerId}
              onChange={set('farmerId')}
              error={fieldErrors.farmerId}
              options={farmerOptions}
              placeholder="Select a farmer"
              required
            />
            <DateField
              label="Period from"
              value={form.periodFrom}
              onChange={set('periodFrom')}
              error={fieldErrors.periodFrom}
              required
            />
            <DateField
              label="Period to"
              value={form.periodTo}
              onChange={set('periodTo')}
              error={fieldErrors.periodTo}
              required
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
