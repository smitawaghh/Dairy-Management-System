import { useEffect, useState } from 'react';
import { Plus, Wallet } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as cashAdvanceApi from '../api/cashAdvanceApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

const EMPTY_FORM = {
  farmerId: '',
  advanceDate: todayIso(),
  amount: '',
  remarks: '',
};

function toPayload(form) {
  return {
    farmerId: Number(form.farmerId),
    advanceDate: form.advanceDate,
    amount: Number(form.amount),
    remarks: form.remarks || null,
  };
}

export default function CashAdvancesPage() {
  const [advances, setAdvances] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([cashAdvanceApi.listCashAdvances(), farmerApi.listFarmers()])
      .then(([advanceList, farmerList]) => {
        setAdvances(advanceList);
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
      await cashAdvanceApi.createCashAdvance(toPayload(form));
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
      render: (a) => (
        <span>
          {a.farmerName} <span className="muted">{a.farmerCode}</span>
        </span>
      ),
    },
    { key: 'advanceDate', header: 'Date', render: (a) => formatDate(a.advanceDate) },
    { key: 'amount', header: 'Amount', align: 'right', render: (a) => `₹${Number(a.amount).toLocaleString('en-IN')}` },
    { key: 'remarks', header: 'Remarks', render: (a) => a.remarks || '—' },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader
        title="Cash Advances"
        description="Cash advances given to farmers, posted as ledger debits automatically."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate} disabled={farmers.length === 0 && !loading}>
            <Plus aria-hidden="true" />
            Add Cash Advance
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={advances}
          loading={loading}
          error={error}
          emptyIcon={Wallet}
          emptyTitle="No cash advances yet"
          emptyDescription="Record a cash advance given to a farmer."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add Cash Advance
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add Cash Advance"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="cash-advance-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Add Advance'}
            </button>
          </>
        }
      >
        <form id="cash-advance-form" onSubmit={handleSave}>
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
              label="Advance date"
              value={form.advanceDate}
              onChange={set('advanceDate')}
              error={fieldErrors.advanceDate}
              required
            />
            <InputField
              label="Amount"
              type="number"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={set('amount')}
              error={fieldErrors.amount}
              required
            />
            <InputField
              label="Remarks"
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
