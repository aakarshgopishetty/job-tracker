import { useState } from 'react';
import Login from './Login.jsx';
import Tracker from './Tracker.jsx';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const save = t => { t ? localStorage.setItem('token', t) : localStorage.removeItem('token'); setToken(t); };
  return token ? <Tracker onLogout={() => save(null)} /> : <Login onLogin={save} />;
}
