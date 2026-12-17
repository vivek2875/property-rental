import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { BookVisit, MyVisits } from './Visits';

const API = 'http://localhost:5000/api/properties';
const input = 'border border-slate-300 bg-white rounded-lg px-3 py-2';

function ClickPicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.wrap()) });
  return null;
}

export default function Properties({ user }) {
  const [list, setList] = useState([]);
  const [city, setCity] = useState('');
  const [point, setPoint] = useState(null);
  const [km, setKm] = useState(5);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const auth = { Authorization: `Bearer ${localStorage.getItem('token')}` };
  const isOwner = user.role === 'owner';

  async function load() {
    const params = new URLSearchParams({ city });
    if (!isOwner && point) {
      params.set('lat', point.lat);
      params.set('lng', point.lng);
      params.set('km', km);
    }
    const res = await fetch(`${API}?${params}`, { headers: auth });
    if (res.ok) setList(await res.json());
  }
  useEffect(() => { load(); }, [city, km, isOwner ? null : point]);

  async function add(e) {
    e.preventDefault();
    if (!point) return setError('Click the map to set the location');
    const form = e.target;
    const data = new FormData(form);
    data.set('lat', point.lat);
    data.set('lng', point.lng);
    setSaving(true);
    const res = await fetch(API, { method: 'POST', headers: auth, body: data });
    setSaving(false);
    if (!res.ok) return setError((await res.json()).message);
    setError('');
    setPoint(null);
    form.reset();
    load();
  }

  return (
    <main className="max-w-5xl mx-auto p-4 space-y-4">
      <p>{isOwner ? 'Click the map to place your property' : 'Click the map to search nearby'}</p>
      <MapContainer center={[30.34, 76.39]} zoom={12} style={{ height: '20rem' }}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        <ClickPicker onPick={setPoint} />
        {point && <CircleMarker center={point} pathOptions={{ color: 'red' }} />}
        {list.filter((p) => p.location).map((p) => (
          <CircleMarker key={p._id} center={[p.location.coordinates[1], p.location.coordinates[0]]}>
            <Popup>{p.title}: ₹{p.rent}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {!isOwner && point && (
        <div className="flex gap-3">
          <select value={km} onChange={(e) => setKm(e.target.value)} className={input}>
            {[2, 5, 10, 25].map((n) => <option key={n} value={n}>Within {n} km</option>)}
          </select>
          <button onClick={() => setPoint(null)} className="underline">Clear</button>
        </div>
      )}

      {isOwner && (
        <form onSubmit={add} className="bg-white rounded-xl shadow p-4 grid gap-2 sm:grid-cols-2">
          <input name="title" placeholder="Title" required className={input} />
          <input name="city" placeholder="City" required className={input} />
          <input name="rent" type="number" min="0" placeholder="Monthly rent" required className={input} />
          <input name="image" type="file" accept="image/*" className={input} />
          <button disabled={saving} className="sm:col-span-2 bg-blue-600 text-white rounded-lg py-2 disabled:opacity-50">
            {saving ? 'Adding...' : 'Add property'}
          </button>
        </form>
      )}
      {error && <p className="text-red-600">{error}</p>}

      <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Search by city" className={`${input} w-full`} />
            {list.length === 0 && <p>No properties found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <div key={p._id} className="bg-white rounded-xl shadow hover:shadow-lg transition flex flex-col overflow-hidden">
            {p.image ? (
              <img src={p.image} alt={p.title} className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-48 flex items-center justify-center bg-slate-500/20 text-5xl">🏠</div>
            )}
            <div className="p-4 flex flex-col flex-1">
              <h2 className="font-bold text-lg">{p.title}</h2>
              <p className="capitalize opacity-70">📍 {p.city}</p>
              <p className="mt-1 text-xl font-bold text-blue-600">
                ₹{Number(p.rent).toLocaleString('en-IN')}
                <span className="text-sm font-normal opacity-70"> / month</span>
              </p>
              {!isOwner && <div className="mt-auto pt-2"><BookVisit propertyId={p._id} /></div>}
            </div>
          </div>
        ))}
      </div>
      <MyVisits />
    </main>
  );
}