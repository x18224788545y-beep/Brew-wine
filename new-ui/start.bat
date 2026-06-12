@echo off
chcp 65001 >nul
echo.
echo   NEXUS — 个人 AI 指挥中心
echo   ─────────────────────────
echo.

cd /d "%~dp0"

echo [1/2] 安装依赖...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [错误] npm install 失败，请确认已安装 Node.js
    pause
    exit /b 1
)

echo.
echo [2/2] 启动开发服务器...
echo.
echo   前端  http://localhost:5173
echo   按 Ctrl+C 停止
echo.

call npm run dev
pause
