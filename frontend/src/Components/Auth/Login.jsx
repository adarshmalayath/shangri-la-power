import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Cookies from 'js-cookie';
import { login } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import Alert from '../Common/Alert';
import Field from '../Common/Field';
import { apiError } from '../../utils/format';
import '../../css/layout.css';

const EMAIL_COOKIE = 'myslp_remembered_email';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { saveLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const rememberedEmail = Cookies.get(EMAIL_COOKIE) || '';
  const [email, setEmail] = useState(rememberedEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(!!rememberedEmail);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Please enter your email address';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Please enter a valid email address';
    if (!password) e.password = 'Please enter your password';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });

      // "Remember my email" – keep the email in a cookie for 30 days
      if (remember) Cookies.set(EMAIL_COOKIE, email.trim(), { expires: 30, sameSite: 'Lax' });
      else Cookies.remove(EMAIL_COOKIE);

      saveLogin(res);
      const fallback = res.role === 'ADMIN' ? '/admin' : '/customer';
      const from = location.state?.from;
      navigate(from && from.startsWith(fallback) ? from : fallback, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 400 || status === 401 || status === 403) {
        setFormError('The email address or password is invalid.');
        setErrors({ password: 'Please check your password' });
      } else {
        setFormError(apiError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <div>
          <h1 className="h1">Sign in</h1>
          <p className="muted">Customers and administrators sign in here.</p>
        </div>

        {params.get('expired') && !formError && (
          <Alert type="warning">Your session has expired. Please sign in again.</Alert>
        )}
        {location.state?.registered && !formError && (
          <Alert type="success">Account created. Please sign in.</Alert>
        )}
        <Alert type="error">{formError}</Alert>

        <Field
          label="Email address" id="email" type="email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email}
        />
        <Field
          label="Password" id="password" type="password" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password}
        />

        <label className="checkbox">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember my email address
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="auth-foot">
          New to MySLP? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
