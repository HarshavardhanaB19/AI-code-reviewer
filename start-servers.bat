@echo off
echo ===================================================
echo Starting AI Code Reviewer Servers...
echo ===================================================
echo.
echo Starting Backend (Server)...
start "AI Code Reviewer - Backend" cmd /k "cd C:\Projects\ai-code-reviewer\server && npm run dev"

echo Starting Frontend (Client)...
start "AI Code Reviewer - Frontend" cmd /k "cd C:\Projects\ai-code-reviewer\client && npm run dev"

echo.
echo Servers are starting up! 
echo Two new terminal windows have been opened for you.
echo You can safely close this window.
timeout /t 5 >nul
