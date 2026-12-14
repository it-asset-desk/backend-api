@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title "Barcode Server - Build and Auto-Start 24/7 Setup"
color 0B

echo ================================================================
echo   Barcode Central Server - Build and Permanent Background Setup
echo ================================================================
echo.

echo [1/4] Checking Node.js installation...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed! Please install Node.js first.
    pause
    exit /b 1
)
node -v

echo.
echo [2/4] Building TypeScript Backend (npm run build)...
call npm.cmd run build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed during TypeScript compilation!
    pause
    exit /b 1
)

echo.
echo [3/4] Stopping any previous instance on port 5000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo.
echo [4/4] Setting up Windows Auto-Start (Runs automatically on boot)...
set "SCRIPT_DIR=%~dp0"
set "TARGET_VBS=%SCRIPT_DIR%run-silent.vbs"
set "SHORTCUT_PATH=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BarcodeServer.lnk"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%SHORTCUT_PATH%'); $s.TargetPath = 'wscript.exe'; $s.Arguments = '\"%TARGET_VBS%\"'; $s.WorkingDirectory = '%SCRIPT_DIR%'; $s.Save()"

echo Starting server in background now...
wscript.exe "%TARGET_VBS%"

ping 127.0.0.1 -n 3 >nul

echo.
echo ================================================================
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue; if ($c) { Write-Host ' [SUCCESS] Server is UP and RUNNING in the background!' -ForegroundColor Green; Write-Host ' Port: 5000' -ForegroundColor Cyan; Write-Host ' Status: Permanent 24/7 Auto-Start with Windows is ACTIVE' -ForegroundColor Green; } else { Write-Host ' [WARNING] Server started, please check port 5000.' -ForegroundColor Yellow; }"
echo ================================================================
echo.
echo You can close this window. The server will keep running forever!
echo.
pause
