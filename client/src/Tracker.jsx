import { useEffect, useState } from 'react';
import { api } from './api.js';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const PAGE_SIZE = 10;
const blank = () => ({ company: '', role: '', status: 'Applied', appliedOn: new Date().toLocaleDateString('en-CA'), notes: '' });

export default function Tracker({ onLogout }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [stats, setStats] = useState({});
  const [form, setForm] = useState(blank);
  const [query, setQuery] = useState({ q: '', status: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0); // bump to reload data

  useEffect(() => {
    let stale = false; // ignore replies to older searches
    const params = new URLSearchParams({ ...query, page, limit: PAGE_SIZE + 1 });
    Promise.all([api(`/applications?${params}`), api('/applications/stats')])
      .then(([list, counts]) => {
        if (!stale) {
          setItems(list.slice(0, PAGE_SIZE));
          setHasNext(list.length > PAGE_SIZE);
          setStats(counts);
        }
      })
      .catch(err => !stale && setError(err.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [query, version, page]);

  const changeQuery = update => {
    setPage(1);
    setQuery(update);
  };

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function run(action) {
    setError('');
    try { await action(); setVersion(v => v + 1); } catch (err) { setError(err.message); }
  }
  const save = e => {
    e.preventDefault();
    run(async () => {
      await api(`/applications${form._id ? `/${form._id}` : ''}`, { method: form._id ? 'PUT' : 'POST', body: form });
      setForm(blank());
    });
  };
  const remove = item => {
    if (!confirm(`Delete the application to ${item.company}?`)) return;
    run(async () => {
      await api(`/applications/${item._id}`, { method: 'DELETE' });
      if (form._id === item._id) setForm(blank());
    });
  };

  return (
    <main>
      <header><h1>Job Application Tracker</h1><button className="link" onClick={onLogout}>Log out</button></header>
      <ul className="stats">{STATUSES.map(s => <li key={s}><strong>{stats[s] ?? 0}</strong> {s}</li>)}</ul>

      <form onSubmit={save} className="grid">
        <label>Company<input name="company" value={form.company} onChange={change} maxLength="100" required /></label>
        <label>Role<input name="role" value={form.role} onChange={change} maxLength="100" required /></label>
        <label>Status<select name="status" value={form.status} onChange={change}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Applied on<input name="appliedOn" type="date" value={form.appliedOn} onChange={change} required /></label>
        <label className="wide">Notes<textarea name="notes" value={form.notes} onChange={change} maxLength="1000" /></label>
        <div className="wide">
          <button>{form._id ? 'Save changes' : 'Add application'}</button>
          {form._id && <button type="button" className="link" onClick={() => setForm(blank())}>Cancel</button>}
        </div>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="filters">
        <input aria-label="Search" placeholder="Search company or role" value={query.q} onChange={e => changeQuery({ ...query, q: e.target.value })} />
        <select aria-label="Filter by status" value={query.status} onChange={e => changeQuery({ ...query, status: e.target.value })}>
          <option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? <p>No applications found. Add one using the form above.</p> :
        items.map(item => (
          <article key={item._id}>
            <div>
              <h2>{item.role} at {item.company}</h2>
              <p><span className={item.status}>{item.status}</span>, applied {new Date(item.appliedOn).toLocaleDateString()}</p>
              {item.notes && <p>{item.notes}</p>}
            </div>
            <div>
              <button className="link" onClick={() => setForm({ ...item, appliedOn: item.appliedOn.slice(0, 10) })}>Edit</button>
              <button className="link" onClick={() => remove(item)}>Delete</button>
            </div>
          </article>
        ))}
      <nav aria-label="Application pages">
        <button type="button" disabled={page === 1} onClick={() => setPage(current => current - 1)}>Previous</button>
        <span> Page {page} </span>
        <button type="button" disabled={!hasNext} onClick={() => setPage(current => current + 1)}>Next</button>
      </nav>
    </main>
  );
}
