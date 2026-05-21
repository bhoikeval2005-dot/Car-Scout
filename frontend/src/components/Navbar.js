import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: scrolled ? 'rgba(10,10,15,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border)' : 'none',
      transition: 'all 0.3s',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 70 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'var(--accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🚗</div>
          <span style={{ fontFamily: 'Bebas Neue', fontSize: 26, letterSpacing: '0.06em' }}>
            CAR <span style={{ color: 'var(--accent)' }}>SCOUT</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 15, fontWeight: 500 }}>
          {[['/', 'Home'], ['/cars', 'Browse'], ['/compare', 'Compare']].map(([path, label]) => (
            <Link key={path} to={path} style={{
              padding: '8px 16px', borderRadius: 8,
              color: isActive(path) ? 'var(--accent)' : 'var(--text2)',
              background: isActive(path) ? 'rgba(232,65,42,0.1)' : 'transparent',
              transition: 'all 0.2s',
            }}>{label}</Link>
          ))}
          {user?.role === 'admin' && (
            <Link to="/admin" style={{
              padding: '8px 16px', borderRadius: 8,
              color: isActive('/admin') ? 'var(--accent)' : 'var(--gold)',
              background: isActive('/admin') ? 'rgba(232,65,42,0.1)' : 'rgba(240,180,41,0.08)',
              transition: 'all 0.2s', fontWeight: 700,
            }}>⚙️ Admin</Link>
          )}
        </div>

        {/* Auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <>
              {(user.role === 'seller' || user.role === 'admin') && (
                <Link to="/sell" className="btn btn-primary btn-sm">+ List Car</Link>
              )}
              <Link to="/dashboard" style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 14px', borderRadius: 8,
                background: 'var(--surface)', border: '1px solid var(--border)',
              }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: user.role === 'admin' ? 'var(--gold)' : 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: user.role === 'admin' ? '#000' : '#fff' }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{user.name?.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
