# Outbreak Sentinel – Quick Setup

A climate-driven disease outbreak early warning system.

## Prerequisites

- **Python 3.10+** → https://python.org/downloads
- **Node.js 18+** → https://nodejs.org

## Run (Windows)

Just double-click **`run.bat`** — it starts both servers automatically.

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3001 |
| Backend API | http://localhost:8001 |
| API Docs | http://localhost:8001/docs |

## Manual Start

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Frontend** (new terminal):
```bash
cd frontend
npm install
npm run dev
```

## Login

Register a new account on first run at http://localhost:3001/register

## Features (MECH_AI Edition)

- 🦟 **Targeted Diseases** — Tuned specifically for **Dengue** and **Malaria**.
- 📊 **Dashboard** — Live outbreak metrics & KPIs
- 🗺️ **Regional Risk** — District-level risk heatmaps
- 🔮 **Predictions** — AI-powered outbreak predictions
- ⚙️ **Settings** — Account & system configuration
