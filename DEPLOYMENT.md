# CodeBloom – Beginner Deployment & GitHub Guide

Your CodeBloom codebase is configured for production deployment without changing any UI, features, or existing user data.

---

## Architecture Summary (What Is Already Built)

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS (`npm run build` -> `dist/`)
- **Backend:** Node.js (`>=22.13.0`) + Express + WebSocket (`npm start` -> `tsx server/index.ts`)
- **Database:** SQLite (`node:sqlite` built into Node 22) stored locally at `server/codebloom.sqlite`
- **Deployment Files Already Present:**
  - `.gitignore` (excludes `node_modules/`, `dist/`, `.env`, `.env.*`, `*.sqlite*`, keys, logs)
  - `.env.example` (safe environment variable template)
  - `.nvmrc` (`22.13.0`)
  - `vercel.json` (frontend SPA rewrite + security headers for Vercel)
  - `render.yaml` (backend Blueprint configuration for Render)

---

## Step 1: Install Git on Windows (One-Time Setup)

Git was not yet installed on this computer, so no local `.git` repository or commit could be created automatically.

1. Download **Git for Windows** from https://git-scm.com/download/win
2. Run the installer and click **Next** using the default options until **Finish**.
3. Open a new terminal inside `c:\Users\USER\Desktop\Codebloom` and run:
   ```powershell
   git config --global user.name "Your Name"
   git config --global user.email "your-email@example.com"
   git init
   git branch -M main
   git add .
   git status
   ```
   *(Double-check that `.env` and `server/codebloom.sqlite` do **not** appear in `git status` — `.gitignore` automatically hides them.)*
4. Create your first commit:
   ```powershell
   git commit -m "Initial CodeBloom commit"
   ```

---

## Step 2: Create a Free GitHub Account & Private Repository

1. Go to https://github.com/signup and create a free account.
2. Click the **+** icon in the top-right -> **New repository**.
3. Name it `codebloom`, select **Private**, and click **Create repository** (do **not** check "Add a README" or ".gitignore").
4. Copy the two push commands shown on GitHub under **"…or push an existing repository from the command line"**, e.g.:
   ```powershell
   git remote add origin https://github.com/<your-username>/codebloom.git
   git push -u origin main
   ```
   A browser window will ask you to sign in to GitHub once to authorize the upload.

---

## Step 3: Recommended Hosting Setup (Simplest & Free-Tier Compatible)

Because CodeBloom runs **React/Vite** on the frontend and an **Express + WebSocket + Python runner** on the backend, the simplest hosting split is:

1. **Backend on Render** (`render.yaml` already configured)
2. **Frontend on Vercel** (`vercel.json` already configured)

### Deploy Backend (Render)
1. Create a free account at https://render.com and connect your GitHub account.
2. Click **New + -> Blueprint** (or **Web Service**), select your private `codebloom` repo.
3. Render reads `render.yaml` (`npm install`, start command `npm start`, health check `/api/health`).
4. Add your secret environment variables in Render (copy values from your local `.env`, never commit `.env`):
   - `GEMINI_API_KEY` (for AI Tutor & AI Live Interview)
   - `ADMIN_INITIAL_PASSWORD` (if bootstrapping an initial admin)
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if using Google Login)
   - `FRONTEND_URL` & `ALLOWED_ORIGINS` (set to your Vercel URL once Step 3b completes, e.g. `https://codebloom-app.vercel.app`)
   - `GOOGLE_REDIRECT_URI` (set to `https://<your-render-app>.onrender.com/api/auth/google/callback`)
5. Copy your live Render URL, e.g. `https://codebloom-api.onrender.com`.

### Deploy Frontend (Vercel)
1. Create a free Hobby account at https://vercel.com and connect your GitHub account.
2. Click **Add New... -> Project**, import your private `codebloom` repo.
3. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://<your-render-app>.onrender.com`
   - *(Optional, if using Firebase client login)* `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`
4. Click **Deploy**. Copy your Vercel URL (e.g. `https://codebloom-app.vercel.app`) and paste it into Render's `FRONTEND_URL` and `ALLOWED_ORIGINS` environment variables, then click **Save Changes** in Render.

---

## Step 4: Important Free-Tier & Database Persistence Notes

- **Database Persistence (Important!):**
  - Your local database (`server/codebloom.sqlite`) uses SQLite.
  - On **Render's Free plan**, the filesystem resets whenever the server restarts or redeploys, meaning new student registrations or progress saved in SQLite on Render Free will be wiped on restart.
  - To keep SQLite data permanently on Render, upgrade the Render web service to **Starter (\$7/mo)** + attach a **Persistent Disk (\$0.25/GB/mo)** mounted at `/var/data` and set `SQLITE_PATH=/var/data/codebloom.sqlite`.
- **Free Hosting Sleep:** Render Free web services go to sleep after 15 minutes of inactivity and take ~30–60 seconds to wake up on the first visit.
- **AI API Costs:** Gemini API calls (`GEMINI_API_KEY`) for AI Coding Tutor and AI Live Interview use Google AI Studio quota (free tier has rate/daily limits; pay-as-you-go billing applies if you enable billing).
