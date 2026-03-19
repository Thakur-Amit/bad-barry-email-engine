# 🦇 BAD BARRY ENGINE

**A Zero-Liability, 100% Local Email Marketing Builder.**

BAD BARRY is a ruthless, open-source email design engine built for developers and marketers who refuse to pay monthly server bills. It bypasses cloud database restrictions by storing everything directly on your local hard drive. 

No Supabase. No AWS RDS. No Monthly Subscriptions. Just your PC, your keys, and unlimited emails.

---

## 🔥 Core Features

* **100% Local Vault:** All your templates, designs, and campaigns are saved strictly to your local PC (`data/database.json`). Your data never leaves your machine.
* **B.Y.O.K Architecture (Bring Your Own Key):** The engine shifts the liability to the user. You plug in your own SMTP credentials (Gmail) and your own Image Hosting API (ImgBB). 
* **Premium Drag & Drop:** Built on a modified Unlayer core, giving you enterprise-grade design tools for free.
* **Standalone Windows App:** Packaged with Electron.js so you don't need to touch a terminal. Just double-click and build.

---

## 🛠️ Getting Started (For Windows Users)

Don't want to mess with the code? Just download and run.

1. Go to the [Releases](#) tab on this repository.
2. Download `BAD_BARRY_Setup_1.0.0.exe`.
3. Install and launch.

---

## ⚙️ The One-Time Setup (Crucial)

Since BAD BARRY operates locally with zero server costs, you must configure your own engines before sending your first campaign.

1. Open **BAD BARRY** and click on **⚙️ Settings** on the Dashboard.
2. **Sender Email:** Enter your Gmail address.
3. **App Password:** Generate a 16-character 'App Password' from your Google Account settings and paste it here (Standard passwords won't work for security reasons).
4. **ImgBB API Key:** Go to [api.imgbb.com](https://api.imgbb.com/), get a free API key in 10 seconds, and paste it here. This allows the software to host the images you drag and drop into the email canvas.
5. Click **💾 Lock Configuration**. 

You are now ready to fire unlimited emails.

---

## 💻 For Developers (Run from Source)

Want to modify the engine? Here is how to run the source code:

```bash
# Clone the repository
git clone [https://github.com/yourusername/bad-barry-engine.git](https://github.com/yourusername/bad-barry-engine.git)

# Navigate to the backend folder (The core wrapper)
cd bad-barry-engine/backend

# Install dependencies
npm install

# Boot the Desktop App
npm run dev