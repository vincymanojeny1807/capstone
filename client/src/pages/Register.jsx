import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { IconEye, IconEyeOff } from '../components/Icons.jsx';

const strengthOf = (pw) => {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return pw ? Math.max(score, 1) : 0;
};
const STRENGTH_LABEL = ['', 'Weak', 'Okay', 'Good', 'Strong'];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const strength = strengthOf(form.password);

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your name (at least 2 characters)';
    if (!form.email.trim()) e.email = 'Enter your email address';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'Use at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'The passwords do not match';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast.success('Account created. Add your first medicine.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <form className="auth-card" onSubmit={submit} noValidate>
        <h2>Create your account</h2>
        <p className="muted">It takes under a minute.</p>

        {serverError && <div className="alert" role="alert">{serverError}</div>}

        <div className={`field ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="name">Name</label>
          <input id="name" className="input" autoComplete="name" placeholder="Your name" value={form.name} onChange={set('name')} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className={`field ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="email">Email</label>
          <input id="email" className="input" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className={`field ${errors.password ? 'has-error' : ''}`}>
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 6 characters" value={form.password} onChange={set('password')} />
            <button type="button" className="input-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
          {form.password && (
            <div className="strength" aria-live="polite">
              <div className={`strength-bar s${strength}`}><i /><i /><i /><i /></div>
              <span>{STRENGTH_LABEL[strength]}</span>
            </div>
          )}
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className={`field ${errors.confirm ? 'has-error' : ''}`}>
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" className="input" type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Type it again" value={form.confirm} onChange={set('confirm')} />
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </div>

        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
