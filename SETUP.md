# 🚀 Quick Setup Guide

## Current Status
✅ **Backend server running** on http://localhost:3001  
✅ **Frontend server running** on http://localhost:5173

## ⚠️ Important: API Key Required

Before you can analyze code, you need to add your Google Gemini API key.

### Get Your Free API Key (2 minutes)

1. **Visit Google AI Studio:**  
   https://makersuite.google.com/app/apikey

2. **Sign in** with your Google account

3. **Click "Create API Key"** (free tier available)

4. **Copy the key**

### Configure the Backend

**Option 1 - Easy (Recommended):**
```bash
# Open the .env file in server directory
code server/.env
```

Then replace `your_api_key_here` with your actual key:
```
GEMINI_API_KEY=AIzaSyC...your_actual_key
```

**Option 2 - Command Line:**
```bash
cd server
echo "GEMINI_API_KEY=YOUR_KEY_HERE" > .env
echo "PORT=3001" >> .env
echo "NODE_ENV=development" >> .env
echo "DATABASE_PATH=./db/reviews.db" >> .env
```

### Restart Backend
After adding the key, restart the backend:
```bash
# Stop the current server (Ctrl+C in the terminal)
# Then restart:
cd server
npm run dev
```

## 🎯 Using the Application

1. **Open in Browser:** http://localhost:5173

2. **Upload Code:**
   - Click "Upload Code" tab
   - Drag & drop a code file (or browse)
   - Supported: `.js`, `.ts`, `.py`, `.java`, `.cpp`, `.go`, etc.
   - Click "Analyze Code"

3. **View Analysis:**
   - See AI-generated review
   - Quality score (1-10)
   - Detailed issues with severity
   - Actionable suggestions

4. **Review History:**
   - Click "View Reports"
   - All reviews are saved in SQLite database
   - Click any card to see full details

## 📁 Project Structure

```
code-review-app/
├── server/          # Backend (Node.js + Express)
│   ├── server.js    # Main API server ✅ RUNNING
│   ├── .env         # ⚠️ ADD YOUR API KEY HERE
│   └── db/          # SQLite database (auto-created)
│
└── src/             # Frontend (React + TypeScript)
    └── components/  # UI components ✅ RUNNING
```

## 🔧 Troubleshooting

**"API key not configured" error?**
- Make sure you added the key to `server/.env`
- Restart the backend server

**Upload fails?**
- Check file size (max 5MB)
- Ensure file extension is supported
- Check backend server is running (port 3001)

**Database errors?**
- Delete `server/db/reviews.db` and restart
- It will be recreated automatically

## 📖 Full Documentation

See [README.md](file:///Users/sudarshan/.gemini/antigravity/playground/obsidian-kilonova/code-review-app/README.md) for complete documentation.

See [walkthrough.md](file:///Users/sudarshan/.gemini/antigravity/brain/4cd50ac4-83a2-4fd4-8239-a0d94624689e/walkthrough.md) for technical details and architecture.

## ✨ You're All Set!

Once you add your API key, you can start analyzing code with AI! 🎉
