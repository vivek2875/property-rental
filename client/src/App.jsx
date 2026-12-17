import { useState, useEffect } from 'react';
import Properties from './Properties';

const API = 'http://localhost:5000/api/auth';
const input = 'w-full border border-slate-300 rounded-lg px-3 py-2';

export default function App() {
  const [mode, setMode] = useState('login');
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const isSignup = mode === 'register';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`${API}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setUser(data.user))
      .catch(() => setError('Cannot reach the server'));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const res = await fetch(`${API}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      localStorage.setItem('token', data.token);
      setUser(data.user);
    } catch {
      setError('Cannot reach the server');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  if (user)
    return (
      <>
        <nav className="bg-white shadow px-6 py-3 flex flex-wrap justify-between items-center gap-2">
          <span className="text-xl font-bold text-blue-600">RentEase</span>
          <div className="flex items-center gap-4">
            <span>{user.name} ({user.role})</span>
            <button onClick={logout} className="border rounded-lg px-3 py-1">Log out</button>
          </div>
        </nav>
        <Properties user={user} />
      </>
    );

  return (
    <main className="max-w-sm mx-auto mt-16 p-6 bg-white rounded-xl shadow">
      <h1 className="text-2xl font-bold mb-4">{isSignup ? 'Sign up' : 'Log in'}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        {isSignup && <input name="name" placeholder="Name" required className={input} />}
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password" required minLength={8} className={input} />
        {isSignup && (
          <select name="role" className={input}>
            <option value="tenant">Tenant</option>
            <option value="owner">Owner</option>
          </select>
        )}
        {error && <p className="text-red-600">{error}</p>}
        <button className="w-full bg-blue-600 text-white rounded-lg py-2">
          {isSignup ? 'Create account' : 'Log in'}
        </button>
      </form>
      <button onClick={() => { setMode(isSignup ? 'login' : 'register'); setError(''); }} className="mt-4 underline">
        {isSignup ? 'Have an account? Log in' : 'New here? Sign up'}
      </button>
    </main>
  );
}