@echo off
setlocal
title Barcode Server Status
color 0A

echo Checking Barcode Server Status...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue; if ($c) { $p = Get-Process -Id $c.OwningProcess[0] -ErrorAction SilentlyContinue; Write-Host ' [RUNNING] Barcode Server is ACTIVE!' -ForegroundColor Green; Write-Host (' PID: ' + $p.Id + ' | Memory: ' + [math]::Round($p.WorkingSet64/1MB, 2) + ' MB') -ForegroundColor Cyan; try { $res = Invoke-RestMethod -Uri 'http://localhost:5000/api/health' -TimeoutSec 3; Write-Host (' API Health: ' + $res.status + ' | Devices: ' + $res.stats.devicesCount + ' | Faults: ' + $res.stats.faultsCount) -ForegroundColor Green } catch { Write-Host ' API is starting up...' -ForegroundColor Yellow } } else { Write-Host ' [STOPPED] Barcode Server is NOT running on port 5000.' -ForegroundColor Red }"
echo.
pause
