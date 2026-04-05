@echo off
echo Starting SafeVoice Forensic Vault...
echo.

TITLE SafeVoice Launcher

:: Start the Node.js Backend Server in a new window
echo Starting Backend Server on port 3001...
start "SafeVoice Backend" cmd /k "cd backend && node server.js"

:: Give the backend a second to initialize
timeout /t 2 /nobreak > nul

:: Start the Vite Frontend Server in a new window
echo Starting Frontend Server on port 5173...
start "SafeVoice Frontend" cmd /k "cd frontend && npm run dev -- --port 5173 --strictPort --host"

:: Wait for the frontend to be ready before opening the browser
echo Waiting for servers to initialize...
timeout /t 3 /nobreak > nul

:: Open the default browser to the locally hosted application
echo Opening SafeVoice in your browser...
start http://localhost:5173

echo.
echo All systems go! You can close this window. Your terminal windows will remain open to run the servers.
exit
