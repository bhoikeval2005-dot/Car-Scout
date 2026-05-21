import React, { useState } from 'react';
import { carAPI } from '../utils/api';
import { toast } from 'react-toastify';

const fmt = (p) => p?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const CAR_PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80';

const SPECS = [
  { key: 'price', label: 'Price', fmt: fmt },
  { key: 'year', label: 'Year', fmt: v => v },
  { key: 'mileage', label: 'Mileage', fmt: v => `${v?.toLocaleString()} km` },
  { key: 'fuelType', label: 'Fuel Type', fmt: v => v },
  { key: 'transmission', label: 'Transmission', fmt: v => v },
  { key: 'bodyType', label: 'Body Type', fmt: v => v },
  { key: 'condition', label: 'Condition', fmt: v => v },
  { key: 'color', label: 'Color', fmt: v => v },
  { key: 'location', label: 'Location', fmt: v => v },
  { key: 'inspectionStatus', label: 'Inspection', fmt: v => v },
];

export default function Compare() {
  const [carIds, setCarIds] = useState(['', '']);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCompare = async () => {
    const ids = carIds.filter(Boolean);
    if (ids.length < 2) { toast.error('Enter at least 2 car IDs'); return; }
    setLoading(true);
    try {
      const { data } = await carAPI.compare(ids);
      if (data.length < 2) { toast.error('Could not find all cars'); return; }
      setCars(data);
    } catch { toast.error('Failed to fetch cars'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }} className="page-enter">
      <div className="container" style={{ padding: '40px 24px' }}>
        <h1 style={{ fontSize: 48, marginBottom: 8 }}>COMPARE <span style={{ color: 'var(--accent)' }}>CARS</span></h1>
        <p style={{ color: 'var(--text2)', marginBottom: 40 }}>Enter Car IDs from listings to compare them side by side</p>

        {/* Input */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 32 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            {carIds.map((id, i) => (
              <div key={i} style={{ flex: 1, minWidth: 200 }}>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>CAR {i + 1} ID</label>
                <input className="input-field" placeholder="MongoDB ObjectId" value={id} onChange={e => {
                  const updated = [...carIds];
                  updated[i] = e.target.value;
                  setCarIds(updated);
                }} />
              </div>
            ))}
            {carIds.length < 4 && (
              <button className="btn btn-outline" onClick={() => setCarIds([...carIds, ''])}>+ Add Car</button>
            )}
            <button className="btn btn-primary" onClick={fetchCompare} disabled={loading}>
              {loading ? 'Loading...' : '🔍 Compare'}
            </button>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 12 }}>
            💡 Tip: Copy the Car ID from any car's detail page URL (e.g. /cars/<strong>64abc123...</strong>)
          </div>
        </div>

        {/* Comparison Table */}
        {cars.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <td style={{ padding: '12px 16px', color: 'var(--text3)', fontWeight: 600, fontSize: 13 }}>SPECIFICATION</td>
                  {cars.map(car => (
                    <td key={car._id} style={{ padding: 16, textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderBottom: 'none' }}>
                      <img src={car.images?.[0] || CAR_PLACEHOLDER} alt={car.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 8, marginBottom: 12 }} />
                      <div style={{ fontFamily: 'Bebas Neue', fontSize: 22 }}>{car.make} {car.model}</div>
                      <div style={{ color: 'var(--text2)', fontSize: 14 }}>{car.year}</div>
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SPECS.map(({ key, label, fmt: fmtFn }, idx) => (
                  <tr key={key} style={{ background: idx % 2 === 0 ? 'var(--surface)' : 'var(--bg2)' }}>
                    <td style={{ padding: '14px 16px', color: 'var(--text2)', fontWeight: 600, fontSize: 13, borderRight: '1px solid var(--border)' }}>{label}</td>
                    {cars.map(car => {
                      const vals = cars.map(c => c[key]);
                      const isBest = key === 'price' || key === 'mileage'
                        ? car[key] === Math.min(...vals.filter(Boolean))
                        : key === 'year' ? car[key] === Math.max(...vals.filter(Boolean)) : false;
                      return (
                        <td key={car._id} style={{ padding: '14px 16px', textAlign: 'center', border: '1px solid var(--border)', color: isBest ? 'var(--success)' : 'var(--text)', fontWeight: isBest ? 700 : 400 }}>
                          {fmtFn(car[key]) || '—'}
                          {isBest && <span style={{ marginLeft: 6, fontSize: 12 }}>✓</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {cars.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text2)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>⚖️</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 32, marginBottom: 8 }}>NO CARS TO COMPARE</h3>
            <p>Enter car IDs above to compare specifications side by side</p>
          </div>
        )}
      </div>
    </div>
  );
}
