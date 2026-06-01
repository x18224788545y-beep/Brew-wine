# BrewCraft SCADA v3.2 — Simple Launcher
$scriptDir = $PSScriptRoot
if (-not $scriptDir) { $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path }
Set-Location $scriptDir

$venvPy = Join-Path $scriptDir ".venv\Scripts\python.exe"
if (Test-Path $venvPy) {
    $python = $venvPy
} else {
    foreach ($p in @("python", "python3")) {
        if (Get-Command $p -ErrorAction SilentlyContinue) {
            $python = $p
            break
        }
    }
}

if (-not $python) {
    Write-Host "[ERROR] Python not found. Install: https://www.python.org/downloads/"
    Read-Host "Press Enter"
    exit 1
}

& $python app.py
