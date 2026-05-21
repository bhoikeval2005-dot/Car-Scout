import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import CarCard from '../components/CarCard';
import { carAPI } from '../utils/api';

const STATS = [
  { num: '50K+', label: 'Cars Listed' },
  { num: '120K+', label: 'Happy Buyers' },
  { num: '98%', label: 'Verified Sellers' },
  { num: '4.9★', label: 'User Rating' },
];

const FEATURES = [
  { icon: '🔍', title: 'Smart Search', desc: 'Filter by make, model, price, location and 20+ more parameters to find your perfect car.' },
  { icon: '🛡️', title: 'Virtual Inspection', desc: 'Our certified inspectors verify every listing. Get detailed inspection reports before buying.' },
  { icon: '💰', title: 'Price Comparison', desc: 'Compare prices across multiple listings and get market price insights instantly.' },
  { icon: '🤝', title: 'Direct Chat', desc: 'Talk directly to sellers. Negotiate deals, ask questions, and finalize purchases in-app.' },
  { icon: '📊', title: 'EMI Calculator', desc: 'Instantly calculate EMIs and explore financing options from top banks.' },
  { icon: '⚡', title: 'Fast Listing', desc: 'List your car in under 5 minutes. Reach thousands of buyers instantly.' },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await carAPI.getAll({ limit: 6, sort: 'newest' });
        setFeatured(data.cars);
      } catch {} finally { setLoading(false); }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/cars?search=${search}`);
  };

  return (
    <div className="page-enter">
      {/* Hero */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        background: 'linear-gradient(135deg, var(--bg) 0%, #0f0f1a 50%, #1a0a08 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Background decoration */}
        <div style={{
          position: 'absolute', right: '-10%', top: '50%', transform: 'translateY(-50%)',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(232,65,42,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', left: '5%', bottom: '10%',
          width: '300px', height: '300px',
          background: 'radial-gradient(circle, rgba(240,180,41,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ paddingTop: 100, paddingBottom: 60, position: 'relative' }}>
          <div style={{ maxWidth: 680 }}>
            <div className="badge badge-accent" style={{ marginBottom: 20, fontSize: 14 }}>
              🚀 India's Smartest Car Marketplace
            </div>
            <h1 style={{ fontSize: 'clamp(48px, 8vw, 96px)', marginBottom: 20, lineHeight: 1 }}>
              FIND YOUR<br />
              <span style={{ color: 'var(--accent)', WebkitTextStroke: '2px var(--accent)', WebkitTextFillColor: 'transparent' }}>DREAM CAR</span><br />
              TODAY
            </h1>
            <p style={{ fontSize: 18, color: 'var(--text2)', marginBottom: 40, maxWidth: 500, lineHeight: 1.7 }}>
              Browse 50,000+ verified listings. Compare prices, read inspection reports, and connect with sellers — all in one place.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 40, maxWidth: 560 }}>
              <input
                className="input-field"
                placeholder="Search by make, model, or keyword..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ flex: 1, fontSize: 16, padding: '14px 20px' }}
              />
              <button type="submit" className="btn btn-primary btn-lg" style={{ whiteSpace: 'nowrap' }}>
                🔍 Search
              </button>
            </form>

            {/* Quick filters */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {['SUV', 'Sedan', 'Hatchback', 'Electric', 'Under ₹5L', 'New Cars'].map(f => (
                <button key={f} className="btn btn-outline btn-sm" onClick={() => navigate(`/cars?search=${f}`)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ padding: '40px 24px' }}>
          <div className="grid-4">
            {STATS.map(({ num, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: 48, color: 'var(--accent)', letterSpacing: '0.04em' }}>{num}</div>
                <div style={{ color: 'var(--text2)', fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
            <div>
              <h2 className="section-title">LATEST <span style={{ color: 'var(--accent)' }}>LISTINGS</span></h2>
              <p className="section-sub">Fresh cars added today</p>
            </div>
            <Link to="/cars" className="btn btn-outline">View All →</Link>
          </div>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : (
            <div className="grid-3">
              {featured.map(car => <CarCard key={car._id} car={car} />)}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 className="section-title">WHY <span style={{ color: 'var(--accent)' }}>CAR SCOUT</span>?</h2>
            <p className="section-sub">Everything you need to buy or sell with confidence</p>
          </div>
          <div className="grid-3">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} style={{
                padding: 28, background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', transition: 'all 0.3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ fontSize: 36, marginBottom: 16 }}>{icon}</div>
                <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 24, marginBottom: 10, letterSpacing: '0.04em' }}>{title}</h3>
                <p style={{ color: 'var(--text2)', lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(135deg, #1a0505 0%, var(--bg) 100%)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(36px, 6vw, 72px)', marginBottom: 16 }}>
            READY TO SELL YOUR <span style={{ color: 'var(--accent)' }}>CAR?</span>
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 18, marginBottom: 36, maxWidth: 480, margin: '0 auto 36px' }}>
            List your car in minutes and reach thousands of verified buyers across India.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/cars" className="btn btn-outline btn-lg">Browse Cars</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '40px 0 24px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: 24 }}>CAR <span style={{ color: 'var(--accent)' }}>SCOUT</span></div>
            <div style={{ color: 'var(--text3)', fontSize: 14 }}>© 2025 Car Scout. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
