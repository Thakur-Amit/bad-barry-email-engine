import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error("Local Fetch error:", error);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', backgroundColor: '#0a0a0a', color: '#ffffff', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '50px', borderBottom: '1px solid #222', paddingBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img src="/logo.svg" alt="BAD BARRY Logo" style={{ height: '40px', width: 'auto', display: 'block' }} />
          <h2 style={{ margin: 0, fontWeight: '800', letterSpacing: '1px', color: '#f3f4f6' }}>BAD BARRY</h2>
        </div>
        
        <div>
          <button 
            onClick={() => navigate('/settings')} 
            style={{ padding: '10px 20px', backgroundColor: '#1f2937', color: '#e5e7eb', border: '1px solid #374151', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', marginRight: '15px', transition: '0.2s' }}
          >
            ⚙️ Settings
          </button>
          <button 
            onClick={() => navigate('/editor')} 
            style={{ padding: '10px 24px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)' }}
          >
            + New Campaign
          </button>
        </div>
      </div>

      {/* Grid Area */}
      {loading ? (
        <p style={{ color: '#6b7280', fontSize: '18px', textAlign: 'center', marginTop: '100px' }}>Booting Engine...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {templates.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', border: '2px dashed #333', borderRadius: '12px', color: '#6b7280' }}>
              <h3>No Campaigns Found</h3>
              <p>Click '+ New Campaign' to start building with BAD BARRY.</p>
            </div>
          ) : (
            templates.map(t => (
              <div key={t.id} style={{ backgroundColor: '#111827', padding: '24px', borderRadius: '12px', border: '1px solid #1f2937', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', color: '#f9fafb' }}>{t.campaign_name}</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#6b7280', fontWeight: '500' }}>
                    Created: {new Date(t.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button 
                  onClick={() => navigate('/editor', { state: { templateId: t.id } })} 
                  style={{ marginTop: '24px', padding: '12px', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', width: '100%', fontWeight: '700', letterSpacing: '0.5px' }}
                >
                  Edit Design
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;