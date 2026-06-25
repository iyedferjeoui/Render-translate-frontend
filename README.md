# 🌐 Gemini AI Translator

🔗 **Live demo:** [gemini-translateai.vercel.app](https://gemini-translateai.vercel.app)

A web app that translates text between English, French, and German using Google Gemini AI.

---

## What it does

- Translate text between English, French, and German
- Auto-detect the source language
- Swap languages, copy results, dark mode support

---

## How it works

```
Browser → Vercel (Frontend) → Render (Backend) → Google Gemini AI
```

The API key lives only on the server — the browser never sees it.

---

## Tech stack

| Part | Technology |
|---|---|
| AI | Google Gemini 2.5 Flash |
| Backend | Python + Flask, hosted on Render |
| Frontend | HTML / CSS / JS, hosted on Vercel |

---

## Deploy it yourself

### 1. Get a Gemini API key
Create one free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — make sure to create a **new project** for each key.

### 2. Deploy backend on Render
- Connect your `backend/` folder as a Render Web Service
- Build: `pip install -r requirements.txt` · Start: `gunicorn app:app`
- Add environment variable: `GEMINI_API_KEY_1` = your key

### 3. Set the backend URL in the frontend
In `frontend/script.js`:
```js
const BACKEND_URL = "https://your-app.onrender.com";
```

### 4. Deploy frontend on Vercel
- Connect your `frontend/` folder — Vercel auto-detects `vercel.json`, no config needed.

---

## Run locally

```bash
cd backend
pip install -r requirements.txt
$env:GEMINI_API_KEY_1="your_key_here"  # PowerShell
python app.py
```
Then open `frontend/index.html` in your browser.

---

## Key rotation

Add up to 4 keys (`GEMINI_API_KEY_1` → `_4`) on Render. If one hits its rate limit, the backend automatically tries the next one.

> Each key must come from a **separate Google Cloud project** to actually multiply your quota.

---

*Built by a CS student to learn AI API integration and full-stack deployment.*
