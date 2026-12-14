@echo off
chcp 65001 >nul
title إلغاء التشغيل التلقائي - Barcode Central Server
color 0C

echo ================================================================
echo   جاري إلغاء التشغيل التلقائي مع الويندوز...
echo ================================================================
echo.

set "SHORTCUT_PATH=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BarcodeServer.lnk"

if exist "%SHORTCUT_PATH%" (
    del "%SHORTCUT_PATH%"
    echo.
    echo ================================================================
    echo   ✅ تم إلغاء التشغيل التلقائي للسيرفر بنجاح.
    echo ================================================================
) else (
    echo [INFO] التشغيل التلقائي غير مفعل بالفعل.
)
echo.
pause

