import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { toast } from 'react-toastify';

const fmt = (p) => p?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color = 'var(--accent)' }) => (
  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{label.toUpperCase()}</div>
        <div style={{ fontFamily: 'Bebas Neue', fontSize: 48, color, lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ color: 'var(--text3)', fontSize: 13, marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{ fontSize: 36 }}>{icon}</div>
    </div>
  </div>
);

// ─── Mini Bar Chart ───────────────────────────────────────────────────────────
const MiniChart = ({ data, label, colorKey = 'var(--accent)' }) => {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map(d => d.count));
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
      <h4 style={{ fontFamily: 'Bebas Neue', fontSize: 20, marginBottom: 20, letterSpacing: '0.04em' }}>{label}</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 90, fontSize: 13, color: 'var(--text2)', flexShrink: 0 }}>{d._id || 'Unknown'}</div>
            <div style={{ flex: 1, background: 'var(--bg2)', borderRadius: 4, height: 20, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(d.count / max) * 100}%`, background: colorKey, borderRadius: 4, transition: 'width 0.6s ease', minWidth: 4 }} />
            </div>
            <div style={{ width: 30, fontSize: 13, fontWeight: 600, textAlign: 'right' }}>{d.count}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Main Admin Page ──────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [carSearch, setCarSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [carPage, setCarPage] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [carTotal, setCarTotal] = useState(0);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'admin') { navigate('/'); toast.error('Admin access only'); return; }
  }, [user]);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await API.get('/admin/stats');
      setStats(data);
    } catch { toast.error('Failed to load stats'); }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await API.get('/admin/users', { params: { page: userPage, search: userSearch, limit: 15 } });
      setUsers(data.users);
      setUserTotal(data.total);
    } catch {}
  }, [userPage, userSearch]);

  const loadCars = useCallback(async () => {
    try {
      const { data } = await API.get('/admin/cars', { params: { page: carPage, search: carSearch, limit: 15 } });
      setCars(data.cars);
      setCarTotal(data.total);
    } catch {}
  }, [carPage, carSearch]);

  useEffect(() => {
    setLoading(true);
    const p = tab === 'overview' ? loadStats() : tab === 'users' ? loadUsers() : loadCars();
    p.finally(() => setLoading(false));
  }, [tab, loadStats, loadUsers, loadCars]);

  const changeUserRole = async (id, role) => {
    try {
      await API.put(`/admin/users/${id}`, { role });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their listings?`)) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      setUserTotal(t => t - 1);
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  const toggleCarAvailability = async (id, current) => {
    try {
      const { data } = await API.put(`/admin/cars/${id}`, { isAvailable: !current });
      setCars(prev => prev.map(c => c._id === id ? { ...c, isAvailable: data.isAvailable } : c));
      toast.success(data.isAvailable ? 'Car made available' : 'Car hidden from listings');
    } catch { toast.error('Failed to update car'); }
  };

  const updateInspection = async (id, status) => {
    try {
      await API.put(`/admin/cars/${id}`, { inspectionStatus: status });
      setCars(prev => prev.map(c => c._id === id ? { ...c, inspectionStatus: status } : c));
      toast.success('Inspection status updated');
    } catch { toast.error('Failed to update'); }
  };

  const deleteCar = async (id) => {
    if (!window.confirm('Delete this car listing?')) return;
    try {
      await API.delete(`/admin/cars/${id}`);
      setCars(prev => prev.filter(c => c._id !== id));
      setCarTotal(t => t - 1);
      toast.success('Car deleted');
    } catch { toast.error('Failed to delete car'); }
  };

  const TABS = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'users', label: '👥 Users' },
    { id: 'cars', label: '🚗 Cars' },
  ];

  const ROLE_COLORS = { admin: 'var(--accent)', seller: 'var(--gold)', buyer: 'var(--info)' };

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }} className="page-enter">
      <div className="container" style={{ padding: '32px 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ background: 'var(--accent)', borderRadius: 8, padding: '6px 12px', fontFamily: 'Bebas Neue', fontSize: 14, letterSpacing: '0.06em' }}>
              ADMIN
            </div>
            <h1 style={{ fontSize: 40 }}>CONTROL <span style={{ color: 'var(--accent)' }}>PANEL</span></h1>
          </div>
          <p style={{ color: 'var(--text2)' }}>Full platform management — users, listings, inspections</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 6, marginBottom: 32, width: 'fit-content' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '10px 24px', borderRadius: 8, border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
              background: tab === t.id ? 'var(--accent)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--text2)',
            }}>{t.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <>
            {/* ── OVERVIEW ── */}
            {tab === 'overview' && stats && (
              <div>
                {/* Stat Cards */}
                <div className="grid-4" style={{ marginBottom: 28 }}>
                  <StatCard icon="👥" label="Total Users" value={stats.stats.totalUsers} sub={`+${stats.stats.newUsersToday} today`} />
                  <StatCard icon="🚗" label="Total Listings" value={stats.stats.totalCars} sub={`+${stats.stats.newCarsToday} today`} color="var(--gold)" />
                  <StatCard icon="✅" label="Available Cars" value={stats.stats.availableCars} color="var(--success)" />
                  <StatCard icon="✉️" label="Messages Sent" value={stats.stats.totalMessages} color="var(--info)" />
                </div>

                {/* Charts row */}
                <div className="grid-3" style={{ marginBottom: 28 }}>
                  <MiniChart data={stats.charts.usersByRole} label="Users by Role" colorKey="var(--accent)" />
                  <MiniChart data={stats.charts.carsByCondition} label="Cars by Condition" colorKey="var(--gold)" />
                  <MiniChart data={stats.charts.carsByFuel} label="Cars by Fuel Type" colorKey="var(--info)" />
                </div>

                {/* Recent Activity */}
                <div className="grid-2">
                  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                    <h4 style={{ fontFamily: 'Bebas Neue', fontSize: 20, marginBottom: 16, letterSpacing: '0.04em' }}>🕐 RECENT USERS</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {stats.recent.recentUsers.map(u => (
                        <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg2)', borderRadius: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: ROLE_COLORS[u.role] || 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue', fontSize: 18, flexShrink: 0 }}>
                            {u.name?.charAt(0)}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{u.email}</div>
                          </div>
                          <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 100, background: `${ROLE_COLORS[u.role]}22`, color: ROLE_COLORS[u.role], fontWeight: 700 }}>
                            {u.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                    <h4 style={{ fontFamily: 'Bebas Neue', fontSize: 20, marginBottom: 16, letterSpacing: '0.04em' }}>🔥 TOP VIEWED CARS</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {stats.recent.topViewedCars.map(car => (
                        <div key={car._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg2)', borderRadius: 10 }}>
                          <div style={{ fontSize: 20 }}>🚗</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{car.make} {car.model} {car.year}</div>
                            <div style={{ fontSize: 12, color: 'var(--text3)' }}>by {car.seller?.name}</div>
                          </div>
                          <div style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)' }}>{car.views} 👁️</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── USERS ── */}
            {tab === 'users' && (
              <div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input className="input-field" style={{ maxWidth: 320 }} placeholder="🔍 Search by name or email..." value={userSearch} onChange={e => { setUserSearch(e.target.value); setUserPage(1); }} />
                  <span style={{ color: 'var(--text2)', fontSize: 14 }}>{userTotal} users total</span>
                </div>

                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
                        {['User', 'Email', 'Phone', 'Role', 'Joined', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text3)', fontWeight: 700, letterSpacing: '0.06em' }}>{h.toUpperCase()}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u, i) => (
                        <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: '50%', background: ROLE_COLORS[u.role] || 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue', fontSize: 16, flexShrink: 0 }}>
                                {u.name?.charAt(0)}
                              </div>
                              <span style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text2)' }}>{u.email}</td>
                          <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text2)' }}>{u.phone || '—'}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <select
                              value={u.role}
                              onChange={e => changeUserRole(u._id, e.target.value)}
                              disabled={u.role === 'admin'}
                              style={{ background: `${ROLE_COLORS[u.role]}22`, color: ROLE_COLORS[u.role], border: `1px solid ${ROLE_COLORS[u.role]}44`, borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 700, cursor: u.role === 'admin' ? 'not-allowed' : 'pointer' }}
                            >
                              <option value="buyer">buyer</option>
                              <option value="seller">seller</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--text3)' }}>
                            {new Date(u.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            {u.role !== 'admin' && (
                              <button onClick={() => deleteUser(u._id, u.name)} style={{ background: 'rgba(232,65,42,0.15)', color: 'var(--accent)', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                                🗑️ Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {userTotal > 15 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
                    {Array.from({ length: Math.ceil(userTotal / 15) }, (_, i) => i + 1).slice(0, 10).map(p => (
                      <button key={p} onClick={() => setUserPage(p)} className={`btn btn-sm ${p === userPage ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── CARS ── */}
            {tab === 'cars' && (
              <div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input className="input-field" style={{ maxWidth: 320 }} placeholder="🔍 Search make, model..." value={carSearch} onChange={e => { setCarSearch(e.target.value); setCarPage(1); }} />
                  <span style={{ color: 'var(--text2)', fontSize: 14 }}>{carTotal} listings total</span>
                </div>

                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
                        {['Car', 'Seller', 'Price', 'Views', 'Status', 'Inspection', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text3)', fontWeight: 700, letterSpacing: '0.06em' }}>{h.toUpperCase()}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {cars.map((car, i) => (
                        <tr key={car._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{car.make} {car.model}</div>
                            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{car.year} · {car.condition}</div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text2)' }}>{car.seller?.name || '—'}</td>
                          <td style={{ padding: '14px 16px', fontFamily: 'Bebas Neue', fontSize: 16, color: 'var(--accent)' }}>{fmt(car.price)}</td>
                          <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text2)' }}>{car.views}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <button onClick={() => toggleCarAvailability(car._id, car.isAvailable)} style={{
                              padding: '4px 12px', borderRadius: 100, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                              background: car.isAvailable ? 'rgba(34,197,94,0.15)' : 'rgba(232,65,42,0.15)',
                              color: car.isAvailable ? 'var(--success)' : 'var(--accent)',
                            }}>
                              {car.isAvailable ? '✅ Active' : '🚫 Hidden'}
                            </button>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <select value={car.inspectionStatus} onChange={e => updateInspection(car._id, e.target.value)} style={{
                              background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)',
                              borderRadius: 6, padding: '4px 8px', fontSize: 12, cursor: 'pointer',
                            }}>
                              <option value="Not Inspected">Not Inspected</option>
                              <option value="Pending">Pending</option>
                              <option value="Inspected">Inspected</option>
                            </select>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <button onClick={() => deleteCar(car._id)} style={{ background: 'rgba(232,65,42,0.15)', color: 'var(--accent)', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {carTotal > 15 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
                    {Array.from({ length: Math.ceil(carTotal / 15) }, (_, i) => i + 1).slice(0, 10).map(p => (
                      <button key={p} onClick={() => setCarPage(p)} className={`btn btn-sm ${p === carPage ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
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
