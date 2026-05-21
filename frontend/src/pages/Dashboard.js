import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { carAPI, messageAPI, authAPI } from '../utils/api';
import CarCard from '../components/CarCard';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [myListings, setMyListings] = useState([]);
  const [savedCars, setSavedCars] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadData();
  }, [user, tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'listings' || tab === 'overview') {
        const { data } = await carAPI.getMyListings();
        setMyListings(data);
      }
      if (tab === 'saved') {
        const { data } = await authAPI.getProfile();
        setSavedCars(data.savedCars || []);
      }
      if (tab === 'messages') {
        const { data } = await messageAPI.getConversations();
        setConversations(data);
      }
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await carAPI.delete(id);
      setMyListings(prev => prev.filter(c => c._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const TABS = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'listings', label: '🚗 My Listings', show: user?.role === 'seller' || user?.role === 'admin' },
    { id: 'saved', label: '❤️ Saved Cars' },
    { id: 'messages', label: '✉️ Messages' },
  ].filter(t => t.show !== false);

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh', background: 'var(--bg)' }} className="page-enter">
      <div className="container" style={{ padding: '32px 24px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 40 }}>MY <span style={{ color: 'var(--accent)' }}>DASHBOARD</span></h1>
            <p style={{ color: 'var(--text2)' }}>Welcome back, {user?.name}</p>
          </div>
          {(user?.role === 'seller' || user?.role === 'admin') && (
            <Link to="/sell" className="btn btn-primary">+ New Listing</Link>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 6, marginBottom: 32, width: 'fit-content' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '10px 20px', borderRadius: 8, border: 'none', fontSize: 14, fontWeight: 600,
              background: tab === t.id ? 'var(--accent)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--text2)', cursor: 'pointer', transition: 'all 0.2s',
            }}>{t.label}</button>
          ))}
        </div>

        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <>
            {/* Overview */}
            {tab === 'overview' && (
              <div>
                <div className="grid-4" style={{ marginBottom: 32 }}>
                  {[
                    ['🚗', 'My Listings', myListings.length],
                    ['👁️', 'Total Views', myListings.reduce((a, c) => a + (c.views || 0), 0)],
                    ['❤️', 'Saved Cars', user?.savedCars?.length || 0],
                    ['✉️', 'Conversations', conversations.length],
                  ].map(([icon, label, val]) => (
                    <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
                      <div style={{ fontFamily: 'Bebas Neue', fontSize: 42, color: 'var(--accent)' }}>{val}</div>
                      <div style={{ color: 'var(--text2)' }}>{label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                  <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 16 }}>PROFILE INFO</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {[['Name', user?.name], ['Email', user?.email], ['Phone', user?.phone || 'Not set'], ['Role', user?.role]].map(([k, v]) => (
                      <div key={k} style={{ background: 'var(--bg2)', padding: 14, borderRadius: 10 }}>
                        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>{k.toUpperCase()}</div>
                        <div style={{ fontWeight: 600 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* My Listings */}
            {tab === 'listings' && (
              <div>
                {myListings.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🚗</div>
                    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 28, marginBottom: 8 }}>No Listings Yet</h3>
                    <Link to="/sell" className="btn btn-primary">Create Your First Listing</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                    {myListings.map(car => (
                      <div key={car._id} style={{ position: 'relative' }}>
                        <CarCard car={car} />
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          <Link to={`/sell/${car._id}`} className="btn btn-outline btn-sm" style={{ flex: 1, justifyContent: 'center' }}>✏️ Edit</Link>
                          <button onClick={() => handleDelete(car._id)} className="btn btn-sm" style={{ background: 'rgba(232,65,42,0.15)', color: 'var(--accent)', border: 'none', flex: 1 }}>🗑️ Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Saved Cars */}
            {tab === 'saved' && (
              <div>
                {savedCars.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>❤️</div>
                    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 28 }}>No Saved Cars</h3>
                    <Link to="/cars" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Cars</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                    {savedCars.map(car => <CarCard key={car._id} car={car} />)}
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            {tab === 'messages' && (
              <div>
                {conversations.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>✉️</div>
                    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 28 }}>No Messages</h3>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {conversations.map((conv, i) => (
                      <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue', fontSize: 24, flexShrink: 0 }}>
                          {conv.partner?.name?.charAt(0)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, marginBottom: 2 }}>{conv.partner?.name}</div>
                          <div style={{ fontSize: 13, color: 'var(--text2)' }}>Re: {conv.car?.make} {conv.car?.model}</div>
                          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>{conv.messages?.[0]?.message?.slice(0, 60)}...</div>
                        </div>
                        {conv.unread > 0 && <span className="badge badge-accent">{conv.unread} new</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
