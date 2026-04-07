# Outbreak Sentinel (MECH_AI Edition)

A professional climate-driven disease outbreak early warning system designed for real-time monitoring and predictive analytics of infectious diseases (Dengue and Malaria).

## System Overview

Outbreak Sentinel is a full-stack platform that leverages machine learning and real-time climate data to predict disease outbreaks. It provides hospital administrators and public health officials with actionable insights to optimize resource allocation and readiness.

## Installation Guide

### 1. Prerequisites
- **Python 3.10+**: [Download Python](https://python.org/downloads)
- **Node.js 18+**: [Download Node.js](https://nodejs.org)
- **Git**: [Download Git](https://git-scm.com/)

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

## Running the Project

### Option A: Automatic Start (Windows Only)
Double-click the **`run.bat`** file in the root directory. This script will:
1. Start the FastAPI backend server on port 8000.
2. Wait for the backend to initialize.
3. Start the Vite frontend development server on port 3000.

### Option B: Manual Start
**Backend:**
```bash
cd backend
python main.py
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Service URLs
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

## Core Features

- **Targeted Disease Analysis**: Specialized models for **Dengue** and **Malaria**.
- **Live Dashboard**: Real-time outbreak metrics and performance KPIs.
- **Regional Risk Heatmaps**: Interactive district-level risk visualization.
- **AI-Powered Predictions**: Machine learning models generating future outbreak probabilities.
- **Hospital Readiness & Supply Planning**: Resource management based on predicted demand.
- **Secure Authentication**: JWT-based secure login and RBAC (Role-Based Access Control).

## System Architecture

The project follows a modern decoupled architecture:
1. **Frontend**: React-based SPA (Single Page Application) using Vite for high performance.
2. **Backend**: FastAPI (Python) for asynchronous, high-speed API processing and ML inference.
3. **Database**: SQLite for lightweight, portable data persistence.
4. **ML Engine**: Random Forest and XGBoost models for accurate epidemic forecasting.
