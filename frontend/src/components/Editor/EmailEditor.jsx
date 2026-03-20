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

  // 🔥 NAYA STATE: Image upload loader ko track karne ke liye
  const [isUploading, setIsUploading] = useState(false);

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

  // 🔥 CLEANED: Ab error phenkne wala prompt nahi, seedha input box se value lega
  const handleSaveToDatabase = async () => {
    let campaignName = null;

    if (!editTemplateId) {
      const nameInput = document.getElementById('campaignNameField');
      if (nameInput) campaignName = nameInput.value;
      if (!campaignName) return alert("Pehle box mein campaign ka naam daaliye!");
    }

    if (emailEditorRef.current) {
      emailEditorRef.current.editor.exportHtml(async (data) => {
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

  // 🔥 CLEANED: Seedha box se email uthayega aur fire karega
  const handleSendTestEmail = async () => {
    const testEmailInput = document.getElementById('testEmailField');
    const testEmail = testEmailInput ? testEmailInput.value : '';

    if (!testEmail) return alert("Pehle box mein test email ID daaliye!");

    if (emailEditorRef.current) {
      emailEditorRef.current.editor.exportHtml(async (data) => {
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
      emailEditorRef.current.editor.registerCallback('image', async function (file, done) {
        // 🔥 LOADER CHALU KAREIN
        setIsUploading(true);

        const formData = new FormData();
        formData.append('image', file.attachments ? file.attachments[0] : file);
        try {
          const response = await axios.post('http://localhost:5000/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
          // 🔥 UPLOAD SUCCESS - LOADER BAND KAREIN
          setIsUploading(false);
          done({ progress: 100, url: response.data.url });
        } catch (error) {
          // 🔥 UPLOAD FAIL - LOADER BAND KAREIN
          setIsUploading(false);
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

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

          {/* 🔥 LOADER UI: Ye tabhi aayega jab image process ho rahi hogi */}
          {isUploading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#374151', padding: '6px 12px', borderRadius: '4px' }}>
              <span style={{ color: '#fbbf24', fontWeight: 'bold', fontSize: '14px' }}>
                ⏳ Uploading Image...
              </span>
            </div>
          )}

          {/* TEST EMAIL SECTION */}
          <input
            type="email"
            id="testEmailField"
            placeholder="Test Email ID"
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #374151', backgroundColor: '#1f2937', color: 'white' }}
          />
          <button onClick={handleSendTestEmail} style={{ padding: '8px 16px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>
            🚀 Send Test
          </button>

          {/* SAVE CAMPAIGN SECTION */}
          {!editTemplateId && (
            <input
              type="text"
              id="campaignNameField"
              placeholder="Campaign Name"
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #374151', backgroundColor: '#1f2937', color: 'white' }}
            />
          )}
          <button onClick={handleSaveToDatabase} style={{ padding: '8px 16px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>
            💾 Save Campaign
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