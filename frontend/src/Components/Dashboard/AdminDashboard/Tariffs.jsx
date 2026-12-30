import { useMemo, useState } from 'react';
import { createTariff, getTariffs } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Field from '../../Common/Field';
import Loading from '../../Common/Loading';
import { apiError, dateTime, money, newestFirst } from '../../../utils/format';

const FIELDS = [
  { key: 'daytimeElectricityPrice', label: 'Electricity (day) – £ per kWh', name: 'Day electricity price' },
  { key: 'nighttimeElectricityPrice', label: 'Electricity (night) – £ per kWh', name: 'Night electricity price' },
  { key: 'gasPrice', label: 'Gas – £ per kWh', name: 'Gas price' },
  { key: 'standingCharge', label: 'Standing charge – £ per day', name: 'Standing charge', allowZero: true },
];
const MAX_PRICE = 10;

const toForm = (t) =>
  Object.fromEntries(FIELDS.map(({ key }) => {
    if (!t) return [key, ''];
    const n = Number(t[key]);
    // Show at least 2 decimals (0.20), more only when the price needs them (0.3456)
    return [key, n === 0 ? '0' : n.toFixed(Math.max(2, (String(n).split('.')[1] || '').length))];
  }));

export default function Tariffs() {
  const { data: tariffs, setData, loading, error } = useApi(getTariffs, []);
  const sorted = useMemo(
    () => [...tariffs].sort((a, b) => newestFirst('createdAt')(a, b) || newestFirst('effectiveFrom')(a, b)),
    [tariffs],
  );

  if (loading) return <Loading />;

  return (
    <div className="grid-tariffs">
      {/* The form starts pre-filled with the current tariff */}
      <TariffForm current={sorted[0]} onCreated={(t) => setData((list) => [t, ...list])} />

      <section className="card">
        <h2 className="h2">Tariff history</h2>
        <Alert type="error">{error}</Alert>
        <DataTable
          rows={sorted}
          empty="No tariffs have been set yet."
          columns={[
            { key: 'effectiveFrom', label: 'Effective from', render: (t) => dateTime(t.createdAt || t.effectiveFrom) },
            { key: 'day', label: 'Day', num: true, render: (t) => money(t.daytimeElectricityPrice) },
            { key: 'night', label: 'Night', num: true, render: (t) => money(t.nighttimeElectricityPrice) },
            { key: 'gas', label: 'Gas', num: true, render: (t) => money(t.gasPrice) },
            { key: 'standing', label: 'Standing', num: true, render: (t) => money(t.standingCharge) },
            { key: 'by', label: 'Set by', render: (t) => t.createdByEmail || (t.createdBy ? `Admin #${t.createdBy}` : 'system') },
          ]}
        />
      </section>
    </div>
  );
}

function TariffForm({ current, onCreated }) {
  const [form, setForm] = useState(() => toForm(current));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
    setSuccess('');
  };

  const validate = () => {
    const e = {};
    FIELDS.forEach(({ key, name, allowZero }) => {
      const raw = String(form[key]).trim();
      const n = Number(raw);
      if (raw === '') e[key] = `${name} is required`;
      else if (Number.isNaN(n)) e[key] = `${name} must be a number`;
      else if (allowZero ? n < 0 : n <= 0) e[key] = `${name} must be ${allowZero ? '0 or more' : 'greater than 0'}`;
      else if (n > MAX_PRICE) e[key] = `${name} looks too high (max £${MAX_PRICE})`;
      else if (!/^\d+(\.\d{1,4})?$/.test(raw)) e[key] = `${name} can have at most 4 decimal places`;
    });
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    setSuccess('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { setFormError('Please correct the highlighted fields.'); return; }

    setSaving(true);
    try {
      const body = Object.fromEntries(FIELDS.map(({ key }) => [key, Number(form[key])]));
      const created = await createTariff(body);
      if (created?.id) onCreated(created);
      setSuccess('Tariff saved. New bills will use these prices.');
    } catch (err) {
      setFormError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2 className="h2">Set energy tariff</h2>
        <p className="muted">Prices per kWh for all customers.</p>
        <Alert type="error">{formError}</Alert>
        <Alert type="success">{success}</Alert>
        {FIELDS.map(({ key, label }) => (
          <Field
            key={key} id={key} label={label} type="number" min="0" step="0.0001" inputMode="decimal"
            value={form[key]} onChange={set(key)} error={errors[key]}
          />
        ))}
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save tariff'}
          </button>
        </div>
      </form>
  );
}
