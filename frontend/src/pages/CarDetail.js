import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { carAPI, messageAPI, authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const fmt = (p) => p?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function CarDetail() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [emiMonths, setEmiMonths] = useState(36);
  const [downPayment, setDownPayment] = useState('');

  const CAR_PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80';

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const { data } = await carAPI.getById(id);
        setCar(data);
        setDownPayment(Math.round(data.price * 0.2));
      } catch { navigate('/cars'); }
      finally { setLoading(false); }
    };
    fetchCar();
  }, [id, navigate]);

  const isSaved = user?.savedCars?.includes(id);

  const handleSave = async () => {
    if (!user) { navigate('/login'); return; }
    const { data } = await authAPI.toggleSave(id);
    updateUser({ savedCars: data.savedCars });
    toast.success(isSaved ? 'Removed from saved' : 'Saved!');
  };

  const handleMessage = async () => {
    if (!user) { navigate('/login'); return; }
    if (!message.trim()) return;
    setSending(true);
    try {
      await messageAPI.send({ carId: id, receiverId: car.seller._id, message });
      setMessage('');
      toast.success('Message sent to seller!');
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const calcEMI = () => {
    if (!car) return 0;
    const principal = car.price - (Number(downPayment) || 0);
    const rate = 0.09 / 12;
    const emi = (principal * rate * Math.pow(1 + rate, emiMonths)) / (Math.pow(1 + rate, emiMonths) - 1);
    return Math.round(emi);
  };

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!car) return null;

  const images = car.images?.length ? car.images : [CAR_PLACEHOLDER];

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }} className="page-enter">
      <div className="container" style={{ padding: '32px 24px' }}>
        <Link to="/cars" style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24, display: 'inline-flex', alignItems: 'center', gap: 6 }}>← Back to Listings</Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32, marginTop: 16 }}>
          {/* Left Column */}
          <div>
            {/* Images */}
            <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 16 }}>
              <img src={images[activeImg]} alt={car.title} style={{ width: '100%', height: 420, objectFit: 'cover' }} />
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
                {images.map((img, i) => (
                  <img key={i} src={img} alt="" onClick={() => setActiveImg(i)} style={{
                    width: 80, height: 60, objectFit: 'cover', borderRadius: 8, cursor: 'pointer',
                    border: `2px solid ${i === activeImg ? 'var(--accent)' : 'var(--border)'}`,
                  }} />
                ))}
              </div>
            )}

            {/* Title & Price */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginBottom: 8 }}>{car.make} {car.model} {car.year}</h1>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`badge ${car.condition === 'New' ? 'badge-success' : 'badge-info'}`}>{car.condition}</span>
                    <span className={`badge ${car.inspectionStatus === 'Inspected' ? 'badge-accent' : 'badge-gold'}`}>
                      {car.inspectionStatus === 'Inspected' ? '✓ Inspected' : car.inspectionStatus}
                    </span>
                  </div>
                </div>
                <div className="price-tag" style={{ fontSize: 36 }}>{fmt(car.price)}</div>
              </div>
            </div>

            {/* Specs Grid */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 16, letterSpacing: '0.04em' }}>SPECIFICATIONS</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {[
                  ['🛣️', 'Mileage', `${car.mileage?.toLocaleString()} km`],
                  ['⛽', 'Fuel', car.fuelType],
                  ['⚙️', 'Transmission', car.transmission],
                  ['🚗', 'Body Type', car.bodyType],
                  ['🎨', 'Color', car.color],
                  ['📍', 'Location', car.location],
                ].map(([icon, label, val]) => (
                  <div key={label} style={{ padding: 14, background: 'var(--bg2)', borderRadius: 10 }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 2 }}>{label}</div>
                    <div style={{ fontWeight: 600 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {car.description && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 24 }}>
                <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 12, letterSpacing: '0.04em' }}>DESCRIPTION</h3>
                <p style={{ color: 'var(--text2)', lineHeight: 1.8 }}>{car.description}</p>
              </div>
            )}

            {/* Features */}
            {car.features?.length > 0 && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 24 }}>
                <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 16, letterSpacing: '0.04em' }}>FEATURES</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {car.features.map(f => (
                    <span key={f} className="tag" style={{ background: 'rgba(232,65,42,0.1)', color: 'var(--accent)' }}>✓ {f}</span>
                  ))}
                </div>
              </div>
            )}

            {/* EMI Calculator */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 20, letterSpacing: '0.04em' }}>💰 EMI CALCULATOR</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Down Payment (₹)</label>
                  <input className="input-field" type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Tenure: {emiMonths} months</label>
                  <input type="range" min={12} max={84} step={12} value={emiMonths} onChange={e => setEmiMonths(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--accent)', marginTop: 8 }} />
                </div>
              </div>
              <div style={{ background: 'rgba(232,65,42,0.1)', borderRadius: 10, padding: 20, textAlign: 'center' }}>
                <div style={{ color: 'var(--text2)', marginBottom: 4 }}>Estimated Monthly EMI @ 9% p.a.</div>
                <div className="price-tag" style={{ fontSize: 40 }}>{fmt(calcEMI())}/mo</div>
                <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 4 }}>*For illustrative purposes only</div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div>
            {/* Actions */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 20, position: 'sticky', top: 90 }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { if (!user) navigate('/login'); else toast.success('Interest noted! Seller will be notified.'); }}>
                  🤝 I'm Interested
                </button>
                <button onClick={handleSave} className="btn btn-outline" style={{ padding: '12px 16px' }}>
                  {isSaved ? '❤️' : '🤍'}
                </button>
              </div>

              {/* Seller info */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10, fontWeight: 600 }}>SELLER INFORMATION</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--bg2)', borderRadius: 10 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue', fontSize: 22 }}>
                    {car.seller?.name?.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{car.seller?.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)' }}>{car.seller?.phone || car.seller?.email}</div>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10, fontWeight: 600 }}>SEND MESSAGE</div>
                <textarea
                  className="input-field"
                  rows={4}
                  placeholder="Hi, I'm interested in this car. Can we discuss..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  style={{ resize: 'none', marginBottom: 10 }}
                />
                <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleMessage} disabled={sending}>
                  {sending ? 'Sending...' : '✉️ Send Message'}
                </button>
              </div>

              <div className="divider" />

              {/* Car meta */}
              <div style={{ fontSize: 13, color: 'var(--text3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>👁️ Views</span><span>{car.views}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>📅 Listed</span><span>{new Date(car.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
