@echo off
echo ========================================================
echo   Starting TrustShield AI (PS-06 Hackathon Platform)
echo ========================================================
echo.

echo [1/2] Starting Backend API on http://localhost:8000...
start "TrustShield AI - Backend" cmd /k "cd backend && python run.py"

echo [2/2] Starting Frontend Dashboard on http://localhost:5173...
start "TrustShield AI - Frontend" cmd /k "cd frontend && npm.cmd run dev"

echo.
echo ========================================================
echo   TrustShield AI is starting!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo ========================================================
pause

