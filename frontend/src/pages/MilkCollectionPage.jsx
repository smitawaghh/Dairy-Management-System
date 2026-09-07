import { useEffect, useState } from 'react';
import { Plus, Milk } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import DateField from '../components/forms/DateField';
import * as milkEntryApi from '../api/milkEntryApi';
import * as farmerApi from '../api/farmerApi';
import { formatDate, todayIso } from '../utils/formatDate';

const EMPTY_FORM = {
  farmerId: '',
  collectionDate: todayIso(),
  collectionShift: 'MORNING',
  milkType: 'COW',
  quantity: '',
  fat: '',
  snf: '',
  remarks: '',
};

function toPayload(form) {
  return {
    farmerId: Number(form.farmerId),
    collectionDate: form.collectionDate,
    collectionShift: form.collectionShift,
    milkType: form.milkType,
    quantity: Number(form.quantity),
    fat: Number(form.fat),
    snf: Number(form.snf),
    remarks: form.remarks || null,
  };
}

export default function MilkCollectionPage() {
  const [entries, setEntries] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([milkEntryApi.listMilkEntries(), farmerApi.listFarmers()])
      .then(([entryList, farmerList]) => {
        setEntries(entryList);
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
      await milkEntryApi.createMilkEntry(toPayload(form));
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
      render: (e) => (
        <span>
          {e.farmerName} <span className="muted">{e.farmerCode}</span>
        </span>
      ),
    },
    { key: 'collectionDate', header: 'Date', render: (e) => formatDate(e.collectionDate) },
    { key: 'collectionShift', header: 'Shift' },
    { key: 'milkType', header: 'Type' },
    { key: 'quantity', header: 'Qty (L)', align: 'right' },
    { key: 'fatsnf', header: 'FAT / SNF', align: 'right', render: (e) => `${e.fat} / ${e.snf}` },
    { key: 'ratePerLitre', header: 'Rate/L', align: 'right', render: (e) => `₹${e.ratePerLitre}` },
    { key: 'amount', header: 'Amount', align: 'right', render: (e) => `₹${Number(e.amount).toLocaleString('en-IN')}` },
  ];

  const farmerOptions = farmers.map((f) => ({ value: f.id, label: `${f.farmerCode} — ${f.fullName}` }));

  return (
    <>
      <PageHeader
        title="Milk Collection"
        description="Daily milk collection entries, priced from the applicable rate card."
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate} disabled={farmers.length === 0 && !loading}>
            <Plus aria-hidden="true" />
            Add Milk Entry
          </button>
        }
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={entries}
          loading={loading}
          error={error}
          emptyIcon={Milk}
          emptyTitle="No milk entries yet"
          emptyDescription="Record the first collection entry to get started."
          emptyAction={
            <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add Milk Entry
            </button>
          }
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add Milk Entry"
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="milk-entry-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" inline /> : 'Add Entry'}
            </button>
          </>
        }
      >
        <form id="milk-entry-form" onSubmit={handleSave}>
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
              label="Collection date"
              value={form.collectionDate}
              onChange={set('collectionDate')}
              error={fieldErrors.collectionDate}
              required
            />
            <SelectField
              label="Shift"
              value={form.collectionShift}
              onChange={set('collectionShift')}
              error={fieldErrors.collectionShift}
              options={['MORNING', 'EVENING']}
              required
            />
            <SelectField
              label="Milk type"
              value={form.milkType}
              onChange={set('milkType')}
              error={fieldErrors.milkType}
              options={['COW', 'BUFFALO']}
              required
            />
            <InputField
              label="Quantity (L)"
              type="number"
              step="0.01"
              min="0"
              value={form.quantity}
              onChange={set('quantity')}
              error={fieldErrors.quantity}
              required
            />
            <InputField
              label="FAT %"
              type="number"
              step="0.01"
              min="0"
              max="15"
              value={form.fat}
              onChange={set('fat')}
              error={fieldErrors.fat}
              required
            />
            <InputField
              label="SNF %"
              type="number"
              step="0.01"
              min="0"
              max="15"
              value={form.snf}
              onChange={set('snf')}
              error={fieldErrors.snf}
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
