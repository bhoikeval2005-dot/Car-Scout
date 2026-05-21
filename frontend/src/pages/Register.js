import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'buyer' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(form);
    if (res.success) { toast.success('Account created!'); navigate('/'); }
    else toast.error(res.message);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', paddingTop: 80, paddingBottom: 40 }}>
      <div style={{ width: '100%', maxWidth: 480, padding: 24 }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 40 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🚗</div>
            <h1 style={{ fontSize: 36, marginBottom: 8 }}>JOIN CAR SCOUT</h1>
            <p style={{ color: 'var(--text2)' }}>Create your free account today</p>
          </div>

          <form onSubmit={handleSubmit}>
            {[['name','text','Full Name','Your full name'],['email','email','Email','you@email.com'],['phone','tel','Phone (optional)','9876543210']].map(([field, type, label, ph]) => (
              <div key={field} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>{label.toUpperCase()}</label>
                <input className="input-field" type={type} placeholder={ph} required={field !== 'phone'} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>PASSWORD</label>
              <input className="input-field" type="password" placeholder="Min 6 characters" required minLength={6} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 10, fontWeight: 600 }}>I WANT TO</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[['buyer', '🛒', 'Buy a Car'], ['seller', '💰', 'Sell My Car']].map(([val, icon, label]) => (
                  <button key={val} type="button" onClick={() => setForm({ ...form, role: val })} style={{
                    padding: '14px 16px', borderRadius: 10, border: `2px solid ${form.role === val ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.role === val ? 'rgba(232,65,42,0.1)' : 'var(--bg2)',
                    color: form.role === val ? 'var(--accent)' : 'var(--text2)', fontWeight: 600, fontSize: 15, cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}>
                    <span style={{ display: 'block', fontSize: 24, marginBottom: 4 }}>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 16 }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="divider" />
          <p style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 14 }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
