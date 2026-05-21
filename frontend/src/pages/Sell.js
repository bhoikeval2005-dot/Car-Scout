import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { carAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import ImageUploader from '../components/ImageUploader';

const FIELDS = [
  { key: 'title', label: 'Listing Title', type: 'text', placeholder: '2022 Toyota Fortuner 4x4 — Excellent Condition', required: true, span: 2 },
  { key: 'make', label: 'Make', type: 'select', options: ['Toyota', 'Honda', 'Hyundai', 'Maruti Suzuki', 'Mahindra', 'Tata', 'BMW', 'Mercedes', 'Audi', 'Ford', 'Kia', 'MG', 'Other'], required: true },
  { key: 'model', label: 'Model', type: 'text', placeholder: 'Fortuner', required: true },
  { key: 'year', label: 'Year', type: 'number', placeholder: '2022', required: true },
  { key: 'price', label: 'Price (₹)', type: 'number', placeholder: '2500000', required: true },
  { key: 'mileage', label: 'Mileage (km)', type: 'number', placeholder: '45000', required: true },
  { key: 'color', label: 'Color', type: 'text', placeholder: 'Pearl White', required: true },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'Mumbai, Maharashtra', required: true },
  { key: 'fuelType', label: 'Fuel Type', type: 'select', options: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'], required: true },
  { key: 'transmission', label: 'Transmission', type: 'select', options: ['Manual', 'Automatic', 'CVT'], required: true },
  { key: 'bodyType', label: 'Body Type', type: 'select', options: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Truck', 'Van', 'Wagon'], required: true },
  { key: 'condition', label: 'Condition', type: 'select', options: ['New', 'Used', 'Certified Pre-Owned'], required: true },
];

export default function Sell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({
    title: '', make: 'Toyota', model: '', year: '', price: '', mileage: '',
    color: '', location: '', fuelType: 'Petrol', transmission: 'Manual',
    bodyType: 'Sedan', condition: 'Used', description: '', features: '',
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (isEdit) {
      carAPI.getById(id).then(({ data }) => {
        setForm({ ...data, features: data.features?.join(', ') || '' });
        setImages(data.images || []);
      });
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        images,
        features: form.features ? form.features.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      if (isEdit) await carAPI.update(id, payload);
      else await carAPI.create(payload);
      toast.success(isEdit ? 'Listing updated!' : 'Car listed successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save listing');
    } finally { setLoading(false); }
  };

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }} className="page-enter">
      <div className="container" style={{ maxWidth: 820, padding: '40px 24px' }}>
        <h1 style={{ fontSize: 48, marginBottom: 8 }}>
          {isEdit ? 'EDIT' : 'LIST YOUR'} <span style={{ color: 'var(--accent)' }}>CAR</span>
        </h1>
        <p style={{ color: 'var(--text2)', marginBottom: 40 }}>Fill in the details to {isEdit ? 'update' : 'create'} your listing</p>

        <form onSubmit={handleSubmit}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 20, letterSpacing: '0.04em' }}>🚗 BASIC INFORMATION</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {FIELDS.map(({ key, label, type, placeholder, options, required, span }) => (
                <div key={key} style={{ gridColumn: span === 2 ? 'span 2' : 'span 1' }}>
                  <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>
                    {label.toUpperCase()} {required && <span style={{ color: 'var(--accent)' }}>*</span>}
                  </label>
                  {type === 'select' ? (
                    <select className="input-field" value={form[key]} onChange={e => set(key, e.target.value)} required={required}>
                      {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input className="input-field" type={type} placeholder={placeholder} value={form[key]} onChange={e => set(key, e.target.value)} required={required} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 8, letterSpacing: '0.04em' }}>📸 PHOTOS</h3>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 20 }}>Upload directly from your phone gallery, laptop, or anywhere</p>
            <ImageUploader images={images} onChange={setImages} />
          </div>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 28 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, marginBottom: 20, letterSpacing: '0.04em' }}>📝 DETAILS</h3>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>DESCRIPTION</label>
              <textarea className="input-field" rows={5} placeholder="Describe your car — service history, modifications, reason for selling..." value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text2)', marginBottom: 6, fontWeight: 600 }}>FEATURES <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(comma separated)</span></label>
              <input className="input-field" placeholder="Sunroof, Leather Seats, Reverse Camera, Apple CarPlay, ABS" value={form.features} onChange={e => set('features', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Saving...' : isEdit ? '✅ Update Listing' : '🚀 Publish Listing'}
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate('/dashboard')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
