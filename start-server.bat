@echo off
chcp 65001 >nul
title Barcode Enterprise LAN Server (خادم المنظومة المركزي - TypeScript)
color 0B

echo ================================================================
echo   جاري تشغيل خادم المنظومة المركزي (TypeScript / SQLite)...
echo   Starting Enterprise Barcode LAN Server...
echo ================================================================
echo.

cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo يرجى التأكد من تثبيت Node.js على هذا الجهاز.
    pause
    exit /b 1
)

if not exist "dist\server.js" (
    echo [INFO] Compiling TypeScript source files...
    call npm run build
    if %errorlevel% neq 0 (
        echo [ERROR] TypeScript compilation failed!
        pause
        exit /b 1
    )
)

node dist\server.js
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Server stopped with an error!
    pause
)
