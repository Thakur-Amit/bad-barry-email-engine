import React, { useRef, useState, useEffect } from 'react';
import EmailEditorPackage from 'react-email-editor';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const EmailEditor = EmailEditorPackage.default || EmailEditorPackage;

const MyEmailEditor = () => {
  const emailEditorRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const editTemplateId = location.state?.templateId || null; 
  const [initialDesign, setInitialDesign] = useState(null);
  const [isEditorReady, setIsEditorReady] = useState(false);

  useEffect(() => {
    if (editTemplateId) {
      const fetchDesign = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/templates/${editTemplateId}`);
          if (response.data && response.data.design_data) setInitialDesign(response.data.design_data);
        } catch (error) {
          console.error("Fetch Error:", error);
        }
      };
      fetchDesign();
    }
  }, [editTemplateId]);

  useEffect(() => {
    if (isEditorReady && initialDesign && emailEditorRef.current) {
      emailEditorRef.current.editor.loadDesign(initialDesign);
    }
  }, [isEditorReady, initialDesign]);

  const handleSaveToDatabase = async () => {
    if (emailEditorRef.current) {
      emailEditorRef.current.editor.exportHtml(async (data) => {
        let campaignName = editTemplateId ? null : prompt("Campaign ka naam kya rakhna hai?", "My BAD BARRY Campaign");
        if (!editTemplateId && !campaignName) return; 

        try {
          const payload = { id: editTemplateId, campaign_name: campaignName, design_data: data.design, html_content: data.html };
          await axios.post('http://localhost:5000/api/templates/save', payload);
          navigate('/');
        } catch (error) {
          alert("Save failed. Check console.");
        }
      });
    }
  };

  const handleSendTestEmail = async () => {
    if (emailEditorRef.current) {
      emailEditorRef.current.editor.exportHtml(async (data) => {
        const testEmail = prompt("Kis email ID par test bhejna hai?", "");
        if (!testEmail) return;

        try {
          alert("Firing email...");
          await axios.post('http://localhost:5000/api/send-email', { to_email: testEmail, subject: "Test from BAD BARRY", html_content: data.html });
          alert(`🔥 Success! Email sent.`);
        } catch (error) {
          alert("Failed to send. Settings check karein.");
        }
      });
    }
  };

  const onReady = () => {
    setIsEditorReady(true);
    if (emailEditorRef.current && emailEditorRef.current.editor) {
      emailEditorRef.current.editor.registerCallback('image', async function(file, done) {
        const formData = new FormData();
        formData.append('image', file.attachments ? file.attachments[0] : file);
        try {
          const response = await axios.post('http://localhost:5000/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
          done({ progress: 100, url: response.data.url });
        } catch (error) {
          alert("Image upload failed. API key check karein.");
          done({ progress: 100, url: "" }); 
        }
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', margin: 0, backgroundColor: '#0a0a0a', fontFamily: 'system-ui' }}>
      <div style={{ padding: '12px 24px', backgroundColor: '#111827', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button onClick={() => navigate('/')} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: '#9ca3af', border: '1px solid #374151', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            ← Back
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <img src="/logo.svg" alt="Logo" style={{ height: '28px', width: 'auto' }} />
             <span style={{ color: '#f3f4f6', fontWeight: '800', letterSpacing: '1px' }}>BAD BARRY ENGINE</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleSendTestEmail} style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700' }}>
            🚀 Send Test
          </button>
          <button onClick={handleSaveToDatabase} style={{ padding: '10px 24px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700' }}>
            {editTemplateId ? 'Update Design' : 'Save Campaign'}
          </button>
        </div>
      </div>

      <div style={{ flexGrow: 1 }}>
        <EmailEditor ref={emailEditorRef} onReady={onReady} projectId={1} minHeight="90vh" />
      </div>
    </div>
  );
};

export default MyEmailEditor;