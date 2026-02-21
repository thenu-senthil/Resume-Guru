# Step-by-step: Push to GitHub & Deploy on Vercel (Windows PowerShell)

## Part 1 — Push to GitHub

### 1. Install Git (if needed)
- Download: https://git-scm.com/download/win  
- Or: `winget install Git.Git`  
- Restart PowerShell after installing.

### 2. Create a new repo on GitHub
- Go to https://github.com/new  
- Repository name: e.g. `resume-guru`  
- Choose **Public**.  
- Do **not** check “Add a README” (you already have one).  
- Click **Create repository**.  
- Copy the repo URL, e.g. `https://github.com/YOUR_USERNAME/resume-guru.git`

### 3. Open PowerShell and go to your project
```powershell
cd "C:\Users\thenu\Resume Guru"
```

### 4. Initialize Git and add files
```powershell
git init
git add .
git status
```
- `git status` should list your files (not in `.gitignore`).

### 5. Commit
```powershell
git commit -m "Initial commit: Resume Guru app"
```

### 6. Rename branch to main (if needed)
```powershell
git branch -M main
```

### 7. Add GitHub as remote and push
Replace `YOUR_USERNAME` and `resume-guru` with your repo name if different.
```powershell
git remote add origin https://github.com/YOUR_USERNAME/resume-guru.git
git push -u origin main
```
- If GitHub asks to sign in, use a **Personal Access Token** as the password (Settings → Developer settings → Personal access tokens).

---

## Part 2 — Deploy on Vercel

### 1. Create Vercel account
- Go to https://vercel.com and sign up (e.g. with GitHub).

### 2. Import the GitHub repo
- In Vercel dashboard: **Add New…** → **Project**.  
- **Import** the `resume-guru` (or your repo name) from GitHub.  
- Click **Import**.

### 3. Configure the project
Vercel should detect the repo. Set:

| Setting           | Value          |
|------------------|----------------|
| **Framework Preset** | Other        |
| **Root Directory**   | `./` (leave default) |
| **Build Command**    | `npm run build`      |
| **Output Directory** | `client/dist`        |
| **Install Command**  | `npm install`        |

- If you see these in the UI, leave them. The repo’s `vercel.json` already sets them.

### 4. Environment variables (optional for frontend-only)
- If you deploy **only the frontend** on Vercel, add:
  - **Name:** `VITE_API_URL`  
  - **Value:** `https://YOUR-BACKEND-URL` (see “Backend” below).  
- Then click **Deploy**.

### 5. Deploy
- Click **Deploy**.  
- When it finishes, you get a URL like `https://resume-guru-xxx.vercel.app`.

---

## Part 3 — Backend (so “Generate” works in production)

The app needs the **Node/Express API** (and OpenAI) running somewhere. Two options:

### Option A — Deploy backend on Railway (recommended, free tier)

1. Go to https://railway.app and sign in with GitHub.  
2. **New Project** → **Deploy from GitHub repo** → select `resume-guru`.  
3. In the project, add a **service** and set:
   - **Root Directory:** leave empty (repo root).  
   - **Build Command:** `npm install` (or leave default).  
   - **Start Command:** `node server/index.js`  
   - **Environment variable:** `OPENAI_API_KEY` = your OpenAI key.  
4. Under **Settings** → **Networking** → **Generate Domain**. Copy the URL (e.g. `https://resume-guru-production-xxx.up.railway.app`).  
5. In **Vercel** → your project → **Settings** → **Environment Variables**:
   - Add `VITE_API_URL` = `https://resume-guru-production-xxx.up.railway.app` (no trailing slash).  
6. In Vercel, go to **Deployments** → **⋯** on latest → **Redeploy** so the frontend picks up `VITE_API_URL`.

### Option B — Run backend only on your PC

- In PowerShell:
  ```powershell
  cd "C:\Users\thenu\Resume Guru"
  $env:OPENAI_API_KEY = "your-openai-key"
  node server/index.js
  ```
- In Vercel, set **Environment Variable**:  
  `VITE_API_URL` = `http://YOUR_LOCAL_IP:3001` (e.g. `http://192.168.1.5:3001`).  
- Your phone/other devices can only use this when your PC is on and the server is running.

---

## Quick reference — PowerShell only (GitHub)

```powershell
cd "C:\Users\thenu\Resume Guru"
git init
git add .
git commit -m "Initial commit: Resume Guru app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/resume-guru.git
git push -u origin main
```

Replace `YOUR_USERNAME/resume-guru` with your actual GitHub repo URL.
