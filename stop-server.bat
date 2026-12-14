@echo off
setlocal
title Stop Barcode Server
color 0C

echo Stopping Barcode Central Server on port 5000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$procs = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; if ($procs) { foreach ($p in $procs) { Stop-Process -Id $p -Force -ErrorAction SilentlyContinue; Write-Host \"Killed process PID: $p\" -ForegroundColor Green }; Write-Host 'Server stopped successfully!' -ForegroundColor Green } else { Write-Host 'Server is not running.' -ForegroundColor Yellow }"

pause
