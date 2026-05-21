import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';

const CAR_PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80';

const formatPrice = (p) => p?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const formatMileage = (m) => m?.toLocaleString() + ' km';

export default function CarCard({ car, onSaveToggle }) {
  const { user, updateUser } = useAuth();
  const isSaved = user?.savedCars?.includes(car._id);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const { data } = await authAPI.toggleSave(car._id);
      updateUser({ savedCars: data.savedCars });
      if (onSaveToggle) onSaveToggle();
    } catch {}
  };

  return (
    <Link to={`/cars/${car._id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ position: 'relative', cursor: 'pointer' }}>
        {/* Image */}
        <div style={{ position: 'relative', height: 200, overflow: 'hidden' }}>
          <img
            src={car.images?.[0] || CAR_PLACEHOLDER}
            alt={car.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          />
          {/* Badges */}
          <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
            <span className={`badge ${car.condition === 'New' ? 'badge-success' : car.condition === 'Certified Pre-Owned' ? 'badge-gold' : 'badge-info'}`}>
              {car.condition}
            </span>
            {car.inspectionStatus === 'Inspected' && (
              <span className="badge badge-accent">✓ Inspected</span>
            )}
          </div>
          {/* Save Button */}
          {user && (
            <button onClick={handleSave} style={{
              position: 'absolute', top: 12, right: 12,
              background: isSaved ? 'var(--accent)' : 'rgba(0,0,0,0.6)',
              border: 'none', borderRadius: '50%', width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
              transition: 'all 0.2s', backdropFilter: 'blur(4px)',
            }}>
              {isSaved ? '❤️' : '🤍'}
            </button>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: '16px 18px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: '0.04em', lineHeight: 1.2 }}>{car.make} {car.model}</div>
              <div style={{ color: 'var(--text2)', fontSize: 13 }}>{car.year} · {car.bodyType}</div>
            </div>
            <div className="price-tag" style={{ fontSize: 22 }}>{formatPrice(car.price)}</div>
          </div>

          {/* Tags row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            <span className="tag">⛽ {car.fuelType}</span>
            <span className="tag">⚙️ {car.transmission}</span>
            <span className="tag">📍 {car.location}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <span style={{ color: 'var(--text3)', fontSize: 13 }}>🛣️ {formatMileage(car.mileage)}</span>
            <span style={{ color: 'var(--text3)', fontSize: 13 }}>👁️ {car.views} views</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
