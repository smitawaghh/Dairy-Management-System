import { useEffect, useState } from 'react';
import { Plus, IndianRupee } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as paymentApi from '../api/paymentApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

const EMPTY_FORM = {
  farmerId: '',
  paymentDate: todayIso(),
  amount: '',
  paymentMode: paymentApi.PAYMENT_MODES[0],
  referenceNumber: '',
  remarks: '',
};

function toPayload(form) {
  return {
    farmerId: Number(form.farmerId),
    paymentDate: form.paymentDate,
    amount: Number(form.amount),
    paymentMode: form.paymentMode,
    referenceNumber: form.referenceNumber || null,
    remarks: form.remarks || null,
  };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([paymentApi.listPayments(), farmerApi.listFarmers()])
      .then(([paymentList, farmerList]) => {
        setPayments(paymentList);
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
      await paymentApi.createPayment(toPayload(form));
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
      render: (p) => (
        <span>
          {p.farmerName} <span className="muted">{p.farmerCode}</span>
        </span>
      ),
    },
    { key: 'paymentDate', header: 'Date', render: (p) => formatDate(p.paymentDate) },
    { key: 'amount', header: 'Amount', align: 'right', render: (p) => `₹${Number(p.amount).toLocaleString('en-IN')}` },
    { key: 'paymentMode', header: 'Mode' },
    { key: 'referenceNumber', header: 'Reference', render: (p) => p.referenceNumber || '—' },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader
        title="Payments"
        description="Payments made to farmers, posted as ledger debits automatically."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate} disabled={farmers.length === 0 && !loading}>
            <Plus aria-hidden="true" />
            Add Payment
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={payments}
          loading={loading}
          error={error}
          emptyIcon={IndianRupee}
          emptyTitle="No payments yet"
          emptyDescription="Record a payment made to a farmer."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add Payment
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add Payment"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="payment-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Add Payment'}
            </button>
          </>
        }
      >
        <form id="payment-form" onSubmit={handleSave}>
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
              label="Payment date"
              value={form.paymentDate}
              onChange={set('paymentDate')}
              error={fieldErrors.paymentDate}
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
            <SelectField
              label="Payment mode"
              value={form.paymentMode}
              onChange={set('paymentMode')}
              error={fieldErrors.paymentMode}
              options={paymentApi.PAYMENT_MODES}
              required
            />
            <InputField
              label="Reference number"
              value={form.referenceNumber}
              onChange={set('referenceNumber')}
              error={fieldErrors.referenceNumber}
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
