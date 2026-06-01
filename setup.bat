@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"
title BrewCraft SCADA — Setup

echo.
echo   ============================================
echo   BrewCraft SCADA v3.2 — One-Time Setup
echo   ============================================
echo.

set "NEED_ADMIN=0"

echo   [1/3] Configuring Windows Firewall (port 5090)...
netsh advfirewall firewall add rule name="BrewCraft SCADA 5090" dir=in action=allow protocol=TCP localport=5090 profile=any >nul 2>&1
if !ERRORLEVEL! equ 0 (
    echo   [OK] Firewall rule added
) else (
    netsh advfirewall firewall show rule name="BrewCraft SCADA 5090" >nul 2>&1
    if !ERRORLEVEL! equ 0 (
        echo   [OK] Firewall rule already exists
    ) else (
        echo   [FAIL] Access denied — need administrator rights
        set "NEED_ADMIN=1"
    )
)

echo.
echo   [2/3] Installing Python dependencies...
set "PY=.venv\Scripts\python.exe"
if not exist "!PY!" (
    for %%p in (python python3) do (
        where %%p >nul 2>&1
        if !ERRORLEVEL! equ 0 set "PY=%%p"
    )
)
"!PY!" -m pip install -q flask waitress >nul 2>&1
echo   [OK] Dependencies ready

echo.
echo   [3/3] Auto-start task...
schtasks /delete /tn "BrewCraft SCADA Server" /f >nul 2>&1
schtasks /create /tn "BrewCraft SCADA Server" /tr "\"!PY!\" \"%~dp0app.py\"" /sc onlogon /delay 0000:30 /rl highest /f >nul 2>&1
if !ERRORLEVEL! equ 0 (
    echo   [OK] Server will auto-start on login
) else (
    echo   [WARN] Could not create task (may need admin rights)
    set "NEED_ADMIN=1"
)

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set "IP=%%a"
    set "IP=!IP: =!"
    if not "!IP!"=="127.0.0.1" if not defined LAN set "LAN=!IP!"
)

echo.
echo   ============================================
if "!NEED_ADMIN!"=="1" (
    echo   Some steps failed.
    echo   Please right-click setup.bat ^> Run as administrator
    echo   and run it again.
) else (
    echo   Setup complete!
)
echo   ============================================
echo.
if "!NEED_ADMIN!"=="0" (
    echo   Local:    http://localhost:5090
    if defined LAN echo   Network:  http://!LAN!:5090
    echo.
    echo   Run start.bat to launch the server.
)
echo.
pause
