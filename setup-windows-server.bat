@echo off
setlocal
cd /d "%~dp0"
title "Barcode Central Server - Windows Server 2016 Setup"
color 0B

echo ================================================================
echo   Barcode Central Server - Windows Server Setup (24/7 Service)
echo ================================================================
echo.

echo [1/4] Checking Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed!
    echo Please install Node.js (Recommended: v18 LTS or v20 LTS for Windows Server 2016).
    pause
    exit /b 1
)
node -v

echo.
echo [2/4] Compiling TypeScript Backend (npm run build)...
call npm.cmd run build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed! Please check your code.
    pause
    exit /b 1
)

echo.
echo [3/4] Opening Port 5000 in Windows Firewall...
netsh advfirewall firewall show rule name="Barcode Central Server (Port 5000)" >nul 2>&1
if %errorlevel% neq 0 (
    netsh advfirewall firewall add rule name="Barcode Central Server (Port 5000)" dir=in action=allow protocol=TCP localport=5000
    echo Inbound Firewall Rule added for Port 5000.
) else (
    echo Firewall rule for Port 5000 already exists.
)

echo.
echo [4/4] Registering Windows Scheduled Task (Runs on System Boot without login)...
set "SCRIPT_DIR=%~dp0"
set "TARGET_RUN=%SCRIPT_DIR%run-background.bat"

schtasks /delete /tn "BarcodeCentralServer" /f >nul 2>&1
schtasks /create /tn "BarcodeCentralServer" /tr "\"%TARGET_RUN%\"" /sc onstart /ru SYSTEM /rl highest /f

echo.
echo Starting the server task now...
schtasks /run /tn "BarcodeCentralServer"

ping 127.0.0.1 -n 3 >nul

echo.
echo ================================================================
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue; if ($c) { Write-Host ' [SUCCESS] Server is UP and RUNNING on Port 5000!' -ForegroundColor Green; Write-Host ' - Configured as a permanent Windows Server background service.' -ForegroundColor Green; Write-Host ' - Starts on Boot automatically even if no one logs in.' -ForegroundColor Cyan; } else { Write-Host ' [SUCCESS] Service registered in Task Scheduler (Starts on Boot).' -ForegroundColor Green; }"
echo ================================================================
echo.
pause
