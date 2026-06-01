@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo   BrewCraft — Smart Brewery SCADA  v3.0
echo.

REM ── 检查 Docker ──
where docker >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo   [错误] 未检测到 Docker
    echo   请先安装 Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo   [✓] Docker 已就绪
echo.

REM ── 创建 .env ──
if not exist .env (
    if exist .env.example (
        copy .env.example .env >nul
        echo   [✓] 已创建 .env 配置文件
    )
)

REM ── 解析命令 ──
set MODE=%1
if "%MODE%"=="" set MODE=mock

if /i "%MODE%"=="mock" goto :mock
if /i "%MODE%"=="dev" goto :mock
if /i "%MODE%"=="production" goto :prod
if /i "%MODE%"=="prod" goto :prod
if /i "%MODE%"=="full" goto :full
if /i "%MODE%"=="all" goto :full
if /i "%MODE%"=="stop" goto :stop
if /i "%MODE%"=="down" goto :stop
if /i "%MODE%"=="restart" goto :restart
if /i "%MODE%"=="logs" goto :logs
if /i "%MODE%"=="status" goto :status
if /i "%MODE%"=="tunnel" goto :tunnel
if /i "%MODE%"=="setup" goto :setup
if /i "%MODE%"=="network" goto :network
if /i "%MODE%"=="clean" goto :clean
goto :help

:mock
echo ══════════ 模拟数据模式 ══════════
echo   无需数据库和 PLC 硬件
echo.
echo → 构建并启动容器...
docker compose up --build -d brewery-web
if %ERRORLEVEL% neq 0 (
    echo   [错误] 启动失败，请检查 Docker 是否正常运行
    pause
    exit /b 1
)
echo.
echo ══════════ 启动成功 ══════════
echo.
echo   本机访问:  http://localhost:5000
echo   查看日志:  run.bat logs
echo   停止服务:  run.bat stop
echo.
goto :end

:prod
echo ══════════ 生产模式 ══════════
echo   需要 MySQL 数据库连接
echo.
echo → 构建并启动 Web + MySQL...
docker compose --profile production up --build -d
if %ERRORLEVEL% neq 0 (
    echo   [错误] 启动失败
    pause
    exit /b 1
)
echo.
echo ══════════ 启动成功 ══════════
echo.
echo   SCADA:  http://localhost:5000
echo   MySQL:  localhost:3307
echo.
goto :end

:full
echo ══════════ 完整栈模式 ══════════
echo   Web + MySQL + InfluxDB + Grafana
echo.
echo → 构建并启动全部服务...
docker compose --profile full up --build -d
if %ERRORLEVEL% neq 0 (
    echo   [错误] 启动失败
    pause
    exit /b 1
)
echo.
echo ══════════ 启动成功 ══════════
echo.
echo   SCADA:    http://localhost:5000
echo   Grafana:  http://localhost:3000  (admin / brewery_admin)
echo   InfluxDB: http://localhost:8086
echo.
goto :end

:stop
echo → 停止并移除容器...
docker compose --profile full --profile production down 2>nul
echo   [✓] 已停止
goto :end

:restart
echo → 重启容器...
docker compose restart brewery-web 2>nul || docker compose up -d brewery-web
echo   [✓] 已重启
goto :end

:tunnel
echo ══════════ 公网隧道模式 ══════════
echo   固定 URL，任何设备均可访问
echo.
python tunnel.py
goto :end

:setup
echo ══════════ 隧道方案配置 ══════════
python tunnel.py setup
goto :end

:network
echo ══════════ 网络配置向导 ══════════
call setup_network.bat
goto :end

:logs
docker compose logs -f brewery-web
goto :end

:status
docker compose ps
goto :end

:clean
echo   警告: 将删除所有数据 (不可恢复!)
set /p yn="确认? [y/N] "
if /i "%yn%"=="y" (
    docker compose --profile full --profile production down -v 2>nul
    del .env users.json brewery_data.json 2>nul
    echo   [✓] 已清理
) else (
    echo   已取消
)
goto :end

:help
echo 用法: run.bat [命令]
echo.
echo 命令:
echo   mock        模拟数据模式 (默认) — Docker 一键启动
echo   production  生产模式 — Docker + MySQL + PLC
echo   full        完整栈 — Docker + Grafana + InfluxDB
echo.
echo   不想用 Docker？直接双击 start.bat 即可一键运行
echo.
echo   tunnel      公网隧道 — 固定URL，任何设备可访问
echo   setup       隧道配置向导 — 选择 ngrok/Cloudflare/Localtunnel
echo   network     网络配置 — 防火墙 + IP 检测
echo   stop        停止并移除所有容器
echo   restart     重启 Web 服务
echo   logs        查看实时日志
echo   status      查看运行状态
echo   clean       清理所有数据
echo.

:end
echo.
