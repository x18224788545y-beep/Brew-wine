@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo BrewCraft SCADA v3.2 — Starting...
echo.

:: Find + run Python
if exist ".venv\Scripts\python.exe" (
    .venv\Scripts\python.exe app.py
) else (
    for %%p in (python python3) do (
        where %%p >nul 2>&1
        if not errorlevel 1 (
            %%p app.py
            goto :done
        )
    )
    echo [ERROR] Python not found.
    echo Install: https://www.python.org/downloads/
)
:done
pause
