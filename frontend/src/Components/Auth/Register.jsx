import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkCouncilTax, register } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import Alert from '../Common/Alert';
import Field from '../Common/Field';
import { apiError } from '../../utils/format';
import '../../css/layout.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const PROPERTY_TYPES = [
  ['DETACHED', 'Detached'],
  ['SEMI_DETACHED', 'Semi-detached'],
  ['TERRACED', 'Terraced'],
  ['FLAT', 'Flat'],
  ['COTTAGE', 'Cottage'],
  ['BUNGALOW', 'Bungalow'],
  ['MANSION', 'Mansion'],
];
const ELIGIBLE_BANDS = ['A', 'B', 'C', 'D'];

const passwordStrength = (pw) => {
  if (!pw) return '';
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score >= 4 ? 'Strong' : score >= 3 ? 'Medium' : 'Weak';
};

const empty = {
  email: '', password: '', confirmPassword: '', fullName: '', address: '', postcode: '', propertyType: '',
};

export default function Register() {
  const navigate = useNavigate();
  const { saveLogin } = useAuth();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [band, setBand] = useState(null); // { band } | { error }
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  // Look up the council tax band once a valid postcode has been typed
  const lookUpBand = async () => {
    const postcode = form.postcode.trim().toUpperCase();
    if (!POSTCODE_RE.test(postcode)) { setBand(null); return; }
    try {
      const res = await checkCouncilTax(postcode, form.address.trim());
      setBand(res?.band ? { band: res.band } : null);
    } catch {
      setBand(null); // the band is a nice-to-have – never block registration on it
    }
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email address is required';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Please enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.postcode.trim()) e.postcode = 'Postcode is required';
    else if (!POSTCODE_RE.test(form.postcode.trim())) e.postcode = 'Please enter a valid postcode, e.g. LE1 7RH';
    if (!form.propertyType) e.propertyType = 'Please choose a property type';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setFormError('Please correct the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        email: form.email.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        address: form.address.trim(),
        postcode: form.postcode.trim().toUpperCase(),
        propertyType: form.propertyType,
      });
      if (res?.token) {
        saveLogin(res);
        navigate('/customer', { replace: true });
      } else {
        navigate('/login', { replace: true, state: { registered: true } });
      }
    } catch (err) {
      const msg = apiError(err);
      if (/already|exists|in use|registered/i.test(msg)) {
        setErrors({ email: 'This email address is already associated with an existing account.' });
        setFormError('Please correct the highlighted fields.');
      } else {
        setFormError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const strength = passwordStrength(form.password);

  return (
    <main className="auth-wrap">
      <form className="card auth-card wide" onSubmit={handleSubmit} noValidate>
        <div>
          <h1 className="h1">Create your MySLP account</h1>
          <p className="muted">New accounts start with £500 of energy credit.</p>
        </div>

        <Alert type="error">{formError}</Alert>

        <Field
          label="Email address (your login ID)" id="email" type="email" autoComplete="email"
          value={form.email} onChange={set('email')} error={errors.email}
        />

        <div className="field-row">
          <Field
            label="Password" id="password" type="password" autoComplete="new-password"
            value={form.password} onChange={set('password')} error={errors.password}
            hint={strength && `Strength: ${strength}`}
          />
          <Field
            label="Confirm password" id="confirmPassword" type="password" autoComplete="new-password"
            value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword}
          />
        </div>

        <Field
          label="Full name" id="fullName" autoComplete="name"
          value={form.fullName} onChange={set('fullName')} error={errors.fullName}
        />
        <Field
          label="Address" id="address" autoComplete="street-address"
          value={form.address} onChange={set('address')} error={errors.address}
        />

        <div className="field-row">
          <Field
            label="Postcode" id="postcode" autoComplete="postal-code"
            value={form.postcode} onChange={set('postcode')} onBlur={lookUpBand} error={errors.postcode}
          />
          <Field label="Property type" id="propertyType" error={errors.propertyType}>
            <select
              id="propertyType"
              className={`input ${errors.propertyType ? 'is-error' : ''}`}
              value={form.propertyType}
              onChange={set('propertyType')}
            >
              <option value="">Choose…</option>
              {PROPERTY_TYPES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
        </div>

        {band?.band && (
          <Alert type="info">
            {ELIGIBLE_BANDS.includes(band.band)
              ? `Council tax band ${band.band} – eligible for the 200 SLD cost-of-living payment`
              : `Council tax band ${band.band} – not eligible for the 200 SLD cost-of-living payment`}
          </Alert>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="auth-foot">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
