const express = require('express');
const cors = require('cors');
const multer = require('multer');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const os = require('os');
const axios = require('axios'); // Naya import ImgBB ke liye
require('dotenv').config();

const app = express();
const port = 5000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'dist')));
app.use(express.json({ limit: '50mb' }));

// LOCAL DATABASE & SETTINGS SETUP
const dataFolder = path.join(os.homedir(), '.badbarry_data');
const dbFile = path.join(dataFolder, 'database.json');
const settingsFile = path.join(dataFolder, 'settings.json'); // Aapki banayi hui file

if (!fs.existsSync(dataFolder)) fs.mkdirSync(dataFolder);
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, JSON.stringify([]));

// Agar settings file khali hai ya nahi hai, toh default structure banao
if (!fs.existsSync(settingsFile) || fs.readFileSync(settingsFile, 'utf8').trim() === '') {
  fs.writeFileSync(settingsFile, JSON.stringify({ smtp_email: "", smtp_password: "", imgbb_key: "" }, null, 2));
}

// Helpers
const readDB = () => JSON.parse(fs.readFileSync(dbFile, 'utf8'));
const writeDB = (data) => fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
const readSettings = () => JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
const writeSettings = (data) => fs.writeFileSync(settingsFile, JSON.stringify(data, null, 2));


// --- TEMPLATE APIs (Purana Code) ---
app.post('/api/templates/save', (req, res) => {
  const { id, campaign_name, design_data, html_content } = req.body;
  if (!campaign_name || !design_data || !html_content) return res.status(400).json({ error: "Missing fields." });

  try {
    const db = readDB();
    if (id) {
      const index = db.findIndex(t => t.id === id);
      if (index !== -1) {
        db[index] = { ...db[index], design_data, html_content, updated_at: new Date().toISOString() };
        writeDB(db);
        return res.status(200).json({ message: "Design updated locally!", templateId: id });
      }
    }
    const newTemplate = { id: Date.now().toString(), campaign_name, design_data, html_content, created_at: new Date().toISOString() };
    db.push(newTemplate);
    writeDB(db);
    res.status(200).json({ message: "Template saved locally!", templateId: newTemplate.id });
  } catch (error) {
    res.status(500).json({ error: "File system error." });
  }
});

app.get('/api/templates', (req, res) => res.status(200).json(readDB().reverse()));
app.get('/api/templates/:id', (req, res) => {
  const template = readDB().find(t => t.id === req.params.id);
  template ? res.status(200).json(template) : res.status(404).json({ error: "Not found" });
});


// --- NEW: SETTINGS APIs ---
app.get('/api/settings', (req, res) => {
  try {
    res.status(200).json(readSettings());
  } catch (error) {
    res.status(500).json({ error: "Failed to read settings." });
  }
});

app.post('/api/settings', (req, res) => {
  try {
    writeSettings(req.body);
    res.status(200).json({ message: "Settings saved successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save settings." });
  }
});


// --- UPDATED: SEND EMAIL (Dynamic Settings) ---
app.post('/api/send-email', async (req, res) => {
  const { to_email, subject, html_content } = req.body;
  const settings = readSettings();

  if (!settings.smtp_email || !settings.smtp_password) {
    return res.status(400).json({ error: "Pehle Settings me jaakar apna Email aur App Password daaliye." });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: settings.smtp_email, pass: settings.smtp_password }
    });
    await transporter.sendMail({
      from: `"Byte Force" <${settings.smtp_email}>`,
      to: to_email,
      subject: subject || "Test Campaign",
      html: html_content 
    });
    res.status(200).json({ message: "Email sent!" });
  } catch (error) {
    console.error("Email Error:", error);
    res.status(500).json({ error: "Email fail ho gaya. Apne credentials check karein." });
  }
});


// --- UPDATED: IMAGE UPLOAD (ImgBB Integration) ---
const upload = multer({ dest: 'uploads/' });
app.post('/api/upload', upload.single('image'), async (req, res) => {
  const settings = readSettings();
  
  if (!settings.imgbb_key) {
    // Agar user ne ImgBB key nahi daali, toh temporary local file delete kar do
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: "Pehle Settings me jaakar apni ImgBB API Key daaliye." });
  }

  try {
    // Image ko base64 string me convert karna (ImgBB requirement)
    const imageAsBase64 = fs.readFileSync(req.file.path, 'base64');
    
    // ImgBB API call
    const params = new URLSearchParams();
    params.append('image', imageAsBase64);
    
    const response = await axios.post(`https://api.imgbb.com/1/upload?key=${settings.imgbb_key}`, params);
    
    // Upload hone ke baad temporary local file delete kar dena (Space bachane ke liye)
    fs.unlinkSync(req.file.path);

    // ImgBB se mila public URL frontend ko bhejna
    res.status(200).json({ url: response.data.data.url });

  } catch (error) {
    console.error("ImgBB Upload Error:", error);
    if (req.file) fs.unlinkSync(req.file.path); // Fail hone par bhi kachra saaf karo
    res.status(500).json({ error: "Image upload fail ho gaya. Apni API key check karein." });
  }
});

// Express 5 ka naya standard catch-all route
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => console.log(`Open-Source Local Backend running on port ${port}`));