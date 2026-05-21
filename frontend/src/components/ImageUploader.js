import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function ImageUploader({ images = [], onChange }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const uploadFiles = async (files) => {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (validFiles.length === 0) { setError('Only image files allowed'); return; }
    if (images.length + validFiles.length > 10) { setError('Maximum 10 images allowed'); return; }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      validFiles.forEach(f => formData.append('images', f));
      const user = JSON.parse(localStorage.getItem('carScoutUser') || '{}');
      const { data } = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`,
        },
      });
      onChange([...images, ...data.urls]);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Check Cloudinary config.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    uploadFiles(e.dataTransfer.files);
  };

  const removeImage = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      {/* Drop Zone */}
      <div
        onClick={() => fileRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)',
          padding: '32px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragOver ? 'rgba(232,65,42,0.05)' : 'var(--bg2)',
          transition: 'all 0.2s',
          marginBottom: 16,
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => uploadFiles(e.target.files)}
        />
        {uploading ? (
          <div>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <div style={{ color: 'var(--text2)' }}>Uploading to Cloudinary...</div>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📸</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {dragOver ? 'Drop images here' : 'Click or drag & drop images'}
            </div>
            <div style={{ color: 'var(--text3)', fontSize: 13 }}>
              JPG, PNG, WebP · Max 5MB each · Up to 10 images
            </div>
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div style={{ color: 'var(--accent)', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'rgba(232,65,42,0.1)', borderRadius: 8 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Preview Grid */}
      {images.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 10 }}>
          {images.map((url, i) => (
            <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', aspectRatio: '4/3' }}>
              <img src={url} alt={`upload-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {i === 0 && (
                <div style={{ position: 'absolute', top: 4, left: 4, background: 'var(--accent)', borderRadius: 4, padding: '2px 6px', fontSize: 10, fontWeight: 700 }}>
                  MAIN
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={{
                  position: 'absolute', top: 4, right: 4,
                  background: 'rgba(0,0,0,0.7)', border: 'none',
                  borderRadius: '50%', width: 24, height: 24,
                  color: '#fff', fontSize: 14, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >×</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
        {images.length}/10 images · First image is the main photo
      </div>
    </div>
  );
}
