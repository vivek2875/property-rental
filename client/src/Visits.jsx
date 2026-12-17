import { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api/visits';
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export function BookVisit({ propertyId }) {
  const [message, setMessage] = useState('');

  async function book(e) {
    e.preventDefault();
    const body = { propertyId, ...Object.fromEntries(new FormData(e.target)) };
    const res = await fetch(API, {
      method: 'POST',
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setMessage((await res.json()).message);
    if (res.ok) window.dispatchEvent(new Event('visit-booked'));
  }

  return (
    <form onSubmit={book} className="flex flex-wrap gap-2 justify-center mt-3">
      <input name="date" type="date" required className="border rounded-lg px-2 py-1" />
      <select name="hour" className="border rounded-lg px-2 py-1">
        {[10, 11, 12, 13, 14, 15, 16, 17].map((h) => <option key={h} value={h}>{h}:00</option>)}
      </select>
      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 cursor-pointer">Book visit</button>
      <p className="w-full text-center">{message}</p>
    </form>
  );
}

export function MyVisits() {
  const [visits, setVisits] = useState([]);
  const [status, setStatus] = useState('');

  async function load() {
    setStatus('Refreshing...');
    try {
      const res = await fetch(API, { headers: auth(), cache: 'no-store' });
      if (!res.ok) return setStatus('Could not load visits');
      setVisits(await res.json());
      setStatus(`Updated at ${new Date().toLocaleTimeString('en-IN')}`);
    } catch {
      setStatus('Cannot reach the server');
    }
  }

  useEffect(() => {
    load();
    window.addEventListener('visit-booked', load);
    return () => window.removeEventListener('visit-booked', load);
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="font-bold text-lg">Visits ({visits.length})</h2>
        <button onClick={load} className="border rounded-lg px-3 py-1 cursor-pointer">Refresh</button>
      </div>
      <p className="text-sm opacity-60">{status}</p>
      {visits.map((v) => (
        <div key={v._id} className="flex flex-wrap justify-between gap-2 border-t border-slate-500/30 py-2">
          <span className="font-medium">{v.property?.title}</span>
          <span>{new Date(v.slot).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          <span>{v.tenant?.name}</span>
        </div>
      ))}
    </div>
  );
}