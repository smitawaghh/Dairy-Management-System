import { useEffect, useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as feedSaleApi from '../api/feedSaleApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

const EMPTY_FORM = {
  farmerId: '',
  saleDate: todayIso(),
  feedName: '',
  quantity: '',
  unitPrice: '',
  remarks: '',
};

function toPayload(form) {
  return {
    farmerId: Number(form.farmerId),
    saleDate: form.saleDate,
    feedName: form.feedName,
    quantity: Number(form.quantity),
    unitPrice: Number(form.unitPrice),
    remarks: form.remarks || null,
  };
}

export default function FeedSalesPage() {
  const [feedSales, setFeedSales] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([feedSaleApi.listFeedSales(), farmerApi.listFarmers()])
      .then(([feedSaleList, farmerList]) => {
        setFeedSales(feedSaleList);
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
      await feedSaleApi.createFeedSale(toPayload(form));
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
      render: (f) => (
        <span>
          {f.farmerName} <span className="muted">{f.farmerCode}</span>
        </span>
      ),
    },
    { key: 'saleDate', header: 'Date', render: (f) => formatDate(f.saleDate) },
    { key: 'feedName', header: 'Feed' },
    { key: 'quantity', header: 'Qty', align: 'right' },
    { key: 'unitPrice', header: 'Unit price', align: 'right', render: (f) => `₹${f.unitPrice}` },
    { key: 'totalAmount', header: 'Total', align: 'right', render: (f) => `₹${Number(f.totalAmount).toLocaleString('en-IN')}` },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader
        title="Feed Sales"
        description="Cattle feed sold to farmers, posted as ledger debits automatically."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate} disabled={farmers.length === 0 && !loading}>
            <Plus aria-hidden="true" />
            Add Feed Sale
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={feedSales}
          loading={loading}
          error={error}
          emptyIcon={ShoppingBag}
          emptyTitle="No feed sales yet"
          emptyDescription="Record a feed sale to a farmer."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add Feed Sale
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add Feed Sale"
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="feed-sale-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Add Feed Sale'}
            </button>
          </>
        }
      >
        <form id="feed-sale-form" onSubmit={handleSave}>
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
              label="Sale date"
              value={form.saleDate}
              onChange={set('saleDate')}
              error={fieldErrors.saleDate}
              required
            />
            <InputField
              label="Feed name"
              className="field-span-2"
              value={form.feedName}
              onChange={set('feedName')}
              error={fieldErrors.feedName}
              maxLength={150}
              required
            />
            <InputField
              label="Quantity"
              type="number"
              step="0.001"
              min="0"
              value={form.quantity}
              onChange={set('quantity')}
              error={fieldErrors.quantity}
              required
            />
            <InputField
              label="Unit price"
              type="number"
              step="0.01"
              min="0"
              value={form.unitPrice}
              onChange={set('unitPrice')}
              error={fieldErrors.unitPrice}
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
