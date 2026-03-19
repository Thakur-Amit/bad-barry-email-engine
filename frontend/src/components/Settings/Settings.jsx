import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({ smtp_email: '', smtp_password: '', imgbb_key: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('http://localhost:5000/api/settings')
      .then(res => setSettings(res.data))
      .catch(err => console.error("Load failed", err));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/settings', settings);
      alert("✅ Configuration Locked!");
    } catch (error) {
      alert("❌ Save failed.");
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', backgroundColor: '#0a0a0a', color: '#f3f4f6', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'system-ui' }}>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        <button onClick={() => navigate('/')} style={{ marginBottom: '24px', padding: '8px 16px', backgroundColor: 'transparent', color: '#9ca3af', border: '1px solid #374151', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
          ← Back to Dashboard
        </button>

        <div style={{ backgroundColor: '#111827', padding: '32px', borderRadius: '12px', border: '1px solid #1f2937', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}>
          <h2 style={{ marginTop: 0, fontWeight: '800', fontSize: '24px' }}>⚙️ BAD BARRY Config</h2>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '32px' }}>Local vault. Data never leaves your machine.</p>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#d1d5db' }}>Sender Email Address</label>
              <input 
                type="email" 
                value={settings.smtp_email} 
                onChange={(e) => setSettings({ ...settings, smtp_email: e.target.value })}
                placeholder="you@gmail.com" 
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#d1d5db' }}>Gmail App Password</label>
              <input 
                type="password" 
                value={settings.smtp_password} 
                onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                placeholder="16-character code" 
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <hr style={{ borderColor: '#1f2937', margin: '8px 0', borderStyle: 'solid' }}/>

            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '4px', color: '#d1d5db' }}>ImgBB API Key (Image Hosting)</label>
              <p style={{ fontSize: '12px', color: '#6b7280', marginTop: 0, marginBottom: '12px' }}>Get your free key from api.imgbb.com</p>
              <input 
                type="text" 
                value={settings.imgbb_key} 
                onChange={(e) => setSettings({ ...settings, imgbb_key: e.target.value })}
                placeholder="Paste API key here" 
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <button type="submit" disabled={loading} style={{ padding: '14px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '800', fontSize: '16px', marginTop: '16px', transition: '0.2s' }}>
              {loading ? 'Locking...' : '💾 Lock Configuration'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;