import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin((await api(`/auth/${mode}`, { method: 'POST', body })).token);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <main className="narrow">
      <h1>Job Application Tracker</h1>
      <form onSubmit={submit}>
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength="8" required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
      </button>
    </main>
  );
}
