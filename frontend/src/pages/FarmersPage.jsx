import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, MoreVertical, UserX, Pencil, Users } from 'lucide-react';

import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InputField from '../components/forms/InputField';
import * as farmerApi from '../api/farmerApi';
import { formatDate } from '../utils/formatDate';
import useTranslation from '../hooks/useTranslation';

/* Replaces: src/pages/FarmersPage.jsx */

const EMPTY_FORM = {
  farmerCode: '',
  fullName: '',
  mobile: '',
  village: '',
  address: '',
  bankAccountNumber: '',
  ifsc: '',
  aadhaar: '',
  remarks: '',
};

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

/** Drops blank optional strings so the backend sees `null`, not `""`, for
 *  fields whose validators only run when a value is present (ifsc, aadhaar). */
function toPayload(form) {
  const payload = { ...form };
  for (const key of ['address', 'bankAccountNumber', 'ifsc', 'aadhaar', 'remarks']) {
    if (!payload[key]) payload[key] = null;
  }
  return payload;
}

function FarmerFormFields({ form, setForm, fieldErrors }) {
  const { t } = useTranslation();
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="form-grid">
      <InputField
        label={t('farmers.field.farmerCode')}
        value={form.farmerCode}
        onChange={set('farmerCode')}
        error={fieldErrors.farmerCode}
        required
        maxLength={20}
        placeholder="F-1042"
      />
      <InputField
        label={t('farmers.field.fullName')}
        value={form.fullName}
        onChange={set('fullName')}
        error={fieldErrors.fullName}
        required
        maxLength={100}
      />
      <InputField
        label={t('farmers.field.mobile')}
        value={form.mobile}
        onChange={set('mobile')}
        error={fieldErrors.mobile}
        required
        maxLength={10}
        placeholder="9876543210"
        hint={!fieldErrors.mobile ? t('login.hint') : undefined}
      />
      <InputField
        label={t('farmers.field.village')}
        value={form.village}
        onChange={set('village')}
        error={fieldErrors.village}
        required
        maxLength={100}
      />
      <InputField
        label={t('farmers.field.address')}
        as="textarea"
        className="field-span-2"
        value={form.address}
        onChange={set('address')}
        error={fieldErrors.address}
      />
      <InputField
        label={t('farmers.field.bankAccountNumber')}
        value={form.bankAccountNumber}
        onChange={set('bankAccountNumber')}
        error={fieldErrors.bankAccountNumber}
        maxLength={30}
      />
      <InputField
        label={t('farmers.field.ifsc')}
        value={form.ifsc}
        onChange={(e) => setForm((f) => ({ ...f, ifsc: e.target.value.toUpperCase() }))}
        error={fieldErrors.ifsc}
        maxLength={11}
        placeholder="HDFC0001234"
      />
      <InputField
        label={t('farmers.field.aadhaar')}
        value={form.aadhaar}
        onChange={set('aadhaar')}
        error={fieldErrors.aadhaar}
        maxLength={12}
        placeholder="12 digits"
      />
      <InputField
        label={t('farmers.field.remarks')}
        value={form.remarks}
        onChange={set('remarks')}
        error={fieldErrors.remarks}
      />
    </div>
  );
}

export default function FarmersPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  const [modalMode, setModalMode] = useState(null); // null | 'create' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const tableRef = useRef(null);

  useEffect(() => {
    if (openMenuId === null) return undefined;
    const onPointerDown = (event) => {
      if (!tableRef.current?.contains(event.target)) setOpenMenuId(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [openMenuId]);

  const fetchData = () => {
    farmerApi
      .listFarmers()
      .then((data) => {
        setFarmers(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  const load = () => {
    setLoading(true);
    setError(null);
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return farmers.filter((f) => {
      if (statusFilter === 'active' && !f.active) return false;
      if (statusFilter === 'inactive' && f.active) return false;
      if (!q) return true;
      return (
        f.fullName.toLowerCase().includes(q) ||
        f.farmerCode.toLowerCase().includes(q) ||
        f.village.toLowerCase().includes(q) ||
        f.mobile.includes(q)
      );
    });
  }, [farmers, query, statusFilter]);

  const openCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
  };

  const openEdit = (farmer) => {
    setModalMode('edit');
    setEditingId(farmer.id);
    setForm({
      farmerCode: farmer.farmerCode,
      fullName: farmer.fullName,
      mobile: farmer.mobile,
      village: farmer.village,
      address: farmer.address || '',
      bankAccountNumber: farmer.bankAccountNumber || '',
      ifsc: farmer.ifsc || '',
      aadhaar: farmer.aadhaar || '',
      remarks: farmer.remarks || '',
    });
    setFieldErrors({});
    setOpenMenuId(null);
  };

  const closeModal = () => {
    if (saving) return;
    setModalMode(null);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    try {
      const payload = toPayload(form);
      if (modalMode === 'create') {
        await farmerApi.createFarmer(payload);
      } else {
        await farmerApi.updateFarmer(editingId, payload);
      }
      setModalMode(null);
      load();
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      else setFieldErrors({ farmerCode: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    setDeactivating(true);
    try {
      await farmerApi.deactivateFarmer(deactivateTarget.id);
      setDeactivateTarget(null);
      load();
    } catch (err) {
      setError(err.message);
      setDeactivateTarget(null);
    } finally {
      setDeactivating(false);
    }
  };

  const columns = [
    {
      key: 'fullName',
      header: t('farmers.col.farmer'),
      render: (f) => (
        <span className="cell-farmer">
          <span className="avatar avatar-sm avatar-plain" aria-hidden="true">
            {initials(f.fullName)}
          </span>
          <span>
            {f.fullName} <span className="muted">{f.farmerCode}</span>
          </span>
        </span>
      ),
    },
    { key: 'mobile', header: t('farmers.col.mobile') },
    { key: 'village', header: t('farmers.col.village') },
    {
      key: 'active',
      header: t('common.status'),
      render: (f) => (
        <span className={`badge ${f.active ? 'badge-success' : 'badge-neutral'}`}>
          {f.active ? t('common.active') : t('common.inactive')}
        </span>
      ),
    },
    { key: 'registeredAt', header: t('farmers.col.registered'), render: (f) => formatDate(f.registeredAt) },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (f) => (
        <div className="row-menu" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            aria-label={`${t('common.actions')}: ${f.fullName}`}
            onClick={() => setOpenMenuId((id) => (id === f.id ? null : f.id))}
          >
            <MoreVertical />
          </button>
          {openMenuId === f.id && (
            <div className="row-menu-pop" role="menu">
              <button type="button" className="account-menu-item" role="menuitem" onClick={() => openEdit(f)}>
                <Pencil aria-hidden="true" />
                {t('common.edit')}
              </button>
              {f.active && (
                <button
                  type="button"
                  className="account-menu-item is-danger"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenuId(null);
                    setDeactivateTarget(f);
                  }}
                >
                  <UserX aria-hidden="true" />
                  {t('common.deactivate')}
                </button>
              )}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('farmers.title')}
        description={t('farmers.description')}
        actions={
          <button type="button" className="btn btn-lg btn-primary" onClick={openCreate}>
            <Plus aria-hidden="true" />
            {t('farmers.add')}
          </button>
        }
      />

      <section className="panel" ref={tableRef}>
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar" style={{ marginBottom: 0 }}>
            <div className="toolbar-search">
              <Search aria-hidden="true" />
              <input
                type="search"
                className="input"
                placeholder={t('farmers.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('common.search')}
              />
            </div>
            <div className="toolbar-filters">
              <select
                className="select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label={t('common.status')}
              >
                <option value="active">{t('common.active')}</option>
                <option value="inactive">{t('common.inactive')}</option>
                <option value="all">{t('common.allStatuses')}</option>
              </select>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filtered}
          loading={loading}
          error={error}
          onRowClick={(f) => navigate(`/farmers/${f.id}`)}
          emptyIcon={Users}
          emptyTitle={query ? t('farmers.empty.noMatch') : t('farmers.empty.none')}
          emptyDescription={query ? t('farmers.empty.noMatchDesc') : t('farmers.empty.noneDesc')}
          emptyAction={
            !query && (
              <button type="button" className="btn btn-sm btn-primary" onClick={openCreate}>
                <Plus aria-hidden="true" />
                {t('farmers.add')}
              </button>
            )
          }
        />

        {!loading && !error && filtered.length > 0 && (
          <div className="table-foot">
            <span>{t('farmers.showing', { shown: filtered.length, total: farmers.length })}</span>
          </div>
        )}
      </section>

      <Modal
        open={modalMode !== null}
        onClose={closeModal}
        title={modalMode === 'create' ? t('farmers.modal.add') : t('farmers.modal.edit')}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={closeModal} disabled={saving}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="farmer-form" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? (
                <LoadingSpinner size="sm" inline />
              ) : modalMode === 'create' ? (
                t('farmers.add')
              ) : (
                t('common.saveChanges')
              )}
            </button>
          </>
        }
      >
        <form id="farmer-form" onSubmit={handleSave}>
          <FarmerFormFields form={form} setForm={setForm} fieldErrors={fieldErrors} />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deactivateTarget}
        title={t('farmers.confirmDeactivate.title')}
        description={
          deactivateTarget &&
          t('farmers.confirmDeactivate.description', {
            name: deactivateTarget.fullName,
            code: deactivateTarget.farmerCode,
          })
        }
        confirmLabel={t('common.deactivate')}
        tone="danger"
        loading={deactivating}
        onConfirm={handleDeactivate}
        onClose={() => setDeactivateTarget(null)}
      />
    </>
  );
}
