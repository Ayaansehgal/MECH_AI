@echo off
echo ===============================================
echo   Outbreak Sentinel - Quick Start
echo ===============================================
echo.

:: Start Backend
echo [1/2] Starting Backend (FastAPI)...
start "Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python main.py"

:: Wait a moment for backend to boot
timeout /t 4 /nobreak > nul

:: Start Frontend
echo [2/2] Starting Frontend (Vite)...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo -----------------------------------------------
echo  Backend  -> http://localhost:8000
echo  Frontend -> http://localhost:3000
echo  API Docs -> http://localhost:8000/docs
echo -----------------------------------------------
echo.
echo Both servers are starting... Open http://localhost:3000 in your browser.
pause
