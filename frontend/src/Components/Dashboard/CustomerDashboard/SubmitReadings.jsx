import { useMemo, useState } from 'react';
import { getMeterReadings, submitMeterReading } from '../../../api/customerApi';
import { useAuth } from '../../../context/AuthContext';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import Field from '../../Common/Field';
import Loading from '../../Common/Loading';
import { apiError, date, kwh, money, newestFirst, todayIso, toNumber } from '../../../utils/format';

const METERS = [
  { key: 'daytimeReading', label: 'Daytime electricity reading (kWh)', name: 'Daytime electricity reading' },
  { key: 'nighttimeReading', label: 'Night-time electricity reading (kWh)', name: 'Night-time electricity reading' },
  { key: 'gasReading', label: 'Gas reading (kWh)', name: 'Gas reading' },
];

const emptyForm = { readingDate: todayIso(), daytimeReading: '', nighttimeReading: '', gasReading: '' };

export default function SubmitReadings() {
  const { refreshUser } = useAuth();
  const { data: readings, setData: setReadings, loading } = useApi(getMeterReadings, []);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const previous = useMemo(() => [...readings].sort(newestFirst('readingDate'))[0], [readings]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
    setSuccess('');
  };

  const validate = () => {
    const e = {};
    if (!form.readingDate) e.readingDate = 'Please choose a date';
    else if (form.readingDate > todayIso()) e.readingDate = 'The submission date cannot be in the future';
    else if (previous && form.readingDate <= previous.readingDate) {
      e.readingDate = `The date must be after your previous reading (${date(previous.readingDate)})`;
    }
    METERS.forEach(({ key, name }) => {
      const raw = form[key];
      if (raw === '') e[key] = `${name} is required`;
      else if (Number.isNaN(Number(raw)) || Number(raw) < 0) e[key] = `${name} must be a positive number`;
      else if (previous && Number(raw) < toNumber(previous[key])) {
        e[key] = `${name} (${kwh(raw)}) is lower than your previous reading (${kwh(previous[key])})`;
      }
    });
    return e;
  };

  // Live hint under each meter: green "Previous: x" once the value is valid
  const hintFor = (key) => {
    if (!previous) return undefined;
    return `Previous: ${kwh(previous[key])}`;
  };
  const isValidValue = (key) =>
    form[key] !== '' && !Number.isNaN(Number(form[key])) && (!previous || Number(form[key]) >= toNumber(previous[key]));

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    setSuccess('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const lower = METERS.some(({ key }) => e[key]?.includes('lower than'));
      setFormError(
        lower
          ? 'A new meter reading cannot be lower than your previous reading for the same meter.'
          : 'Please correct the highlighted fields.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitMeterReading({
        readingDate: form.readingDate,
        daytimeReading: Number(form.daytimeReading),
        nighttimeReading: Number(form.nighttimeReading),
        gasReading: Number(form.gasReading),
      });
      setReadings((r) => [res, ...r]);
      setForm({ ...emptyForm, readingDate: todayIso() });
      setSuccess(
        res?.generatedBill
          ? `Readings submitted. A new bill of ${money(res.generatedBill.totalAmount)} has been created.`
          : 'Readings submitted. Your first readings have been saved – your next submission will create a bill.',
      );
      refreshUser();
    } catch (err) {
      setFormError(apiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="grid-form-wide">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2 className="h2">Submit meter readings</h2>
        <Alert type="error">{formError}</Alert>
        <Alert type="success">{success}</Alert>

        <Field
          label="Submission date" id="readingDate" type="date" max={todayIso()}
          value={form.readingDate} onChange={set('readingDate')} error={errors.readingDate}
          hint="Defaults to today"
        />
        {METERS.map(({ key, label }) => (
          <Field
            key={key} label={label} id={key} type="number" min="0" step="0.01" inputMode="decimal"
            value={form[key]} onChange={set(key)} error={errors[key]}
            success={!errors[key] && isValidValue(key) && previous ? hintFor(key) : undefined}
            hint={hintFor(key)}
          />
        ))}

        <div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit readings'}
          </button>
        </div>
      </form>

      <section className="card">
        <h2 className="h2">Your previous readings</h2>
        {previous ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Meter</th><th className="num">Reading</th></tr></thead>
              <tbody>
                <tr><td>Date</td><td className="num">{date(previous.readingDate)}</td></tr>
                <tr><td>Day</td><td className="num">{kwh(previous.daytimeReading)}</td></tr>
                <tr><td>Night</td><td className="num">{kwh(previous.nighttimeReading)}</td></tr>
                <tr><td>Gas</td><td className="num">{kwh(previous.gasReading)}</td></tr>
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">You haven&apos;t submitted any readings yet.</p>
        )}
        <p className="small muted">
          New readings can&apos;t be lower than the previous ones. Your bill = (new − previous) × price per kWh for
          each meter, using the current tariff.
        </p>
      </section>
    </div>
  );
}
