@echo off
setlocal enabledelayedexpansion
title Grand Horizon - Hotel Booking System Launcher

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "APP_URL=http://127.0.0.1:5000"
set "HEALTH_URL=http://127.0.0.1:5000/api/health"

echo ==================================================
echo   Grand Horizon - Hotel Booking System
echo ==================================================
echo.

where python >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\dist\index.html" (
    echo [INFO] Production frontend bundle not found. Building React app...
    where npm >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] npm is required to build the frontend for the first time.
        pause
        exit /b 1
    )
    pushd "%FRONTEND_DIR%"
    if not exist "node_modules" call npm install
    call npm run build
    if errorlevel 1 (
        popd
        echo [ERROR] Frontend build failed.
        pause
        exit /b 1
    )
    popd
)

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri '%HEALTH_URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if %errorlevel%==0 (
    echo [INFO] Server is already running at %APP_URL%. Opening browser...
    start "" "%APP_URL%"
    exit /b 0
)

echo [INFO] Starting Flask server on %APP_URL%...
echo [INFO] Close this window or press Ctrl+C to stop the server.
echo.

start "" /B powershell -NoProfile -WindowStyle Hidden -Command "for ($i=0; $i -lt 30; $i++) { Start-Sleep -Milliseconds 500; try { $r = Invoke-WebRequest -Uri '%HEALTH_URL%' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { Start-Process '%APP_URL%'; exit 0 } } catch {} }"

cd /d "%BACKEND_DIR%"
python run.py
if errorlevel 1 (
    echo.
    echo [ERROR] Server exited with an error.
    pause
)
