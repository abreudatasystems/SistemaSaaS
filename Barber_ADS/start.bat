@echo off
echo ========================================
echo   BARBER ADS - SaaS Multi-Tenant
echo ========================================
echo.

REM Start Backend Server
echo [1/3] Starting Backend Server...
start "Backend Server" cmd /k "cd /d Server && node index.js"
timeout /t 2 /nobreak >nul

REM Start Master Admin Panel
echo [2/3] Starting Master Admin Panel...
start "Master Admin" cmd /k "cd /d Master && npm run dev"
timeout /t 2 /nobreak >nul

REM Start BarberApp Client
echo [3/3] Starting BarberApp Client...
start "BarberApp Client" cmd /k "cd /d "Sistemas saas\BarberApp" && npm run dev"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   All services started successfully!
echo ========================================
echo.
echo Access URLs:
echo   - BarberApp:  http://localhost:5173
echo   - Master:     http://localhost:5174
echo   - Server API: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul
