import { useEffect, useState } from 'react';
import { authApi, medApi } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { todayStr } from '../utils/time.js';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState({});
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    medApi
      .stats(30, todayStr())
      .then((rows) => setTotals(rows.reduce((a, r) => ({ total: a.total + r.total, taken: a.taken + r.taken }), { total: 0, taken: 0 })))
      .catch(() => {});
  }, []);

  const saveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError({ name: 'Enter your name (at least 2 characters)' });
    setError({});
    setBusy('name');
    try {
      const d = await authApi.update({ name: name.trim() });
      setUser(d.user);
      toast.success('Name updated');
    } catch (err) {
      setError({ name: err.message });
    } finally {
      setBusy('');
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (!pw.currentPassword) return setError({ pw: 'Enter your current password' });
    if (pw.newPassword.length < 6) return setError({ pw: 'The new password needs at least 6 characters' });
    setError({});
    setBusy('pw');
    try {
      await authApi.update(pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      setError({ pw: err.message });
    } finally {
      setBusy('');
    }
  };

  const pct = totals && totals.total ? Math.round((totals.taken / totals.total) * 100) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your profile</h1>
          <p className="muted">{user?.email}</p>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Log out</button>
      </div>

      {totals && (
        <div className="stat-row three">
          <div className="stat"><strong>{totals.total}</strong><span>Doses in the last 30 days</span></div>
          <div className="stat st-taken"><strong>{totals.taken}</strong><span>Taken</span></div>
          <div className="stat"><strong>{pct === null ? '–' : `${pct}%`}</strong><span>Adherence</span></div>
        </div>
      )}

      <div className="profile-grid">
        <form className="form-card" onSubmit={saveName} noValidate>
          <h2>Name</h2>
          <div className={`field ${error.name ? 'has-error' : ''}`}>
            <label htmlFor="pname">Display name</label>
            <input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            {error.name && <span className="field-error">{error.name}</span>}
          </div>
          <div className="form-actions"><button className="btn btn-primary" disabled={busy === 'name'}>{busy === 'name' ? 'Saving…' : 'Save name'}</button></div>
        </form>

        <form className="form-card" onSubmit={savePassword} noValidate>
          <h2>Password</h2>
          <div className="field">
            <label htmlFor="cur">Current password</label>
            <input id="cur" className="input" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </div>
          <div className={`field ${error.pw ? 'has-error' : ''}`}>
            <label htmlFor="new">New password</label>
            <input id="new" className="input" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            {error.pw && <span className="field-error">{error.pw}</span>}
          </div>
          <div className="form-actions"><button className="btn btn-primary" disabled={busy === 'pw'}>{busy === 'pw' ? 'Saving…' : 'Change password'}</button></div>
        </form>
      </div>
    </>
  );
}
