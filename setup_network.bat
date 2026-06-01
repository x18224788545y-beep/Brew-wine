@echo off
chcp 65001 >nul
title BrewCraft - 网络访问配置
echo.
echo ═══════════════════════════════════════════
echo   BrewCraft SCADA - 网络访问一键配置
echo ═══════════════════════════════════════════
echo.

REM ── 1. Windows 防火墙入站规则 ──
echo [1/3] 配置 Windows 防火墙 (端口 5000)...
netsh advfirewall firewall add rule name="BrewCraft SCADA" dir=in action=allow protocol=TCP localport=5000 >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo   [√] 防火墙规则已添加 — 允许 5000 端口入站
) else (
    echo   [!] 防火墙规则可能已存在，跳过
)

REM ── 2. 获取本机 IP ──
echo.
echo [2/3] 检测网络地址...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set IP=%%a
    set IP=!IP: =!
    if not "!IP!"=="127.0.0.1" if not defined LAN_IP set LAN_IP=!IP!
)
if defined LAN_IP (
    echo   [√] 本机局域网 IP: %LAN_IP%
) else (
    set LAN_IP=localhost
    echo   [!] 未检测到局域网 IP，使用 localhost
)

REM ── 3. 测试端口连通性 ──
echo.
echo [3/3] 验证端口可访问性...
curl -s -o nul -w "%%{http_code}" http://localhost:5000/api/health >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo   [√] 本地 5000 端口响应正常
) else (
    echo   [!] 5000 端口无响应 — 请先启动 python app.py 或 Docker
)

echo.
echo ═══════════════════════════════════════════
echo   配置完成!
echo.
echo   本机访问:  http://localhost:5000
if not "%LAN_IP%"=="localhost" echo   局域网访问: http://%LAN_IP%:5000
echo.
echo   ══ 在其他设备访问 ══
echo   1. 确保设备连接同一 WiFi/网络
echo   2. 浏览器输入: http://%LAN_IP%:5000
echo   3. 如果仍无法访问，使用隧道模式:
echo      python tunnel.py
echo      (自动生成公网 URL，任何设备均可访问)
echo ═══════════════════════════════════════════
echo.
pause
