import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import CarCard from '../components/CarCard';
import { carAPI } from '../utils/api';

const MAKES = ['Toyota', 'Honda', 'Hyundai', 'Maruti Suzuki', 'Mahindra', 'Tata', 'BMW', 'Mercedes', 'Audi', 'Ford', 'Kia', 'MG'];
const FUEL = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
const TRANS = ['Manual', 'Automatic', 'CVT'];
const BODY = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Truck', 'Van'];
const CONDITIONS = ['New', 'Used', 'Certified Pre-Owned'];
const SORTS = [
  { val: 'newest', label: 'Newest First' },
  { val: 'priceLow', label: 'Price: Low to High' },
  { val: 'priceHigh', label: 'Price: High to Low' },
  { val: 'mileageLow', label: 'Lowest Mileage' },
];

export default function CarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [cars, setCars] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    make: '', fuelType: '', transmission: '', bodyType: '', condition: '',
    minPrice: '', maxPrice: '', minYear: '2000', maxYear: '2025',
    location: '', sort: 'newest',
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 12 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await carAPI.getAll(params);
      setCars(data.cars);
      setTotal(data.total);
      setPages(data.pages);
    } catch {} finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetchCars(); }, [fetchCars]);

  const handleFilter = (key, val) => {
    setFilters(prev => ({ ...prev, [key]: val }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', make: '', fuelType: '', transmission: '', bodyType: '', condition: '', minPrice: '', maxPrice: '', minYear: '2000', maxYear: '2025', location: '', sort: 'newest' });
    setPage(1);
  };

  const FilterSelect = ({ label, field, options }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>{label}</label>
      <select className="input-field" style={{ padding: '10px 14px' }} value={filters[field]} onChange={e => handleFilter(field, e.target.value)}>
        <option value="">All</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
        <div className="container" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="input-field" style={{ flex: 1, minWidth: 200, maxWidth: 400 }}
            placeholder="🔍 Search cars..."
            value={filters.search}
            onChange={e => handleFilter('search', e.target.value)}
          />
          <select className="input-field" style={{ width: 180, padding: '12px 14px' }} value={filters.sort} onChange={e => handleFilter('sort', e.target.value)}>
            {SORTS.map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
          </select>
          <span style={{ color: 'var(--text2)', fontSize: 14 }}>{total} cars found</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '← Hide' : '→ Show'} Filters
          </button>
        </div>
      </div>

      <div className="container" style={{ display: 'flex', gap: 24, padding: '24px 24px', alignItems: 'flex-start' }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <div style={{ width: 260, flexShrink: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: '0.04em' }}>FILTERS</h3>
              <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ fontSize: 12 }}>Clear All</button>
            </div>

            <FilterSelect label="Make" field="make" options={MAKES} />
            <FilterSelect label="Fuel Type" field="fuelType" options={FUEL} />
            <FilterSelect label="Transmission" field="transmission" options={TRANS} />
            <FilterSelect label="Body Type" field="bodyType" options={BODY} />
            <FilterSelect label="Condition" field="condition" options={CONDITIONS} />

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>Price Range (₹)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input-field" style={{ padding: '10px 12px' }} placeholder="Min" type="number" value={filters.minPrice} onChange={e => handleFilter('minPrice', e.target.value)} />
                <input className="input-field" style={{ padding: '10px 12px' }} placeholder="Max" type="number" value={filters.maxPrice} onChange={e => handleFilter('maxPrice', e.target.value)} />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>Year Range</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input-field" style={{ padding: '10px 12px' }} placeholder="From" type="number" value={filters.minYear} onChange={e => handleFilter('minYear', e.target.value)} />
                <input className="input-field" style={{ padding: '10px 12px' }} placeholder="To" type="number" value={filters.maxYear} onChange={e => handleFilter('maxYear', e.target.value)} />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>Location</label>
              <input className="input-field" style={{ padding: '10px 14px' }} placeholder="City or state" value={filters.location} onChange={e => handleFilter('location', e.target.value)} />
            </div>
          </div>
        )}

        {/* Cars Grid */}
        <div style={{ flex: 1 }}>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : cars.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text2)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🚗</div>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 28 }}>No Cars Found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                {cars.map(car => <CarCard key={car._id} car={car} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
