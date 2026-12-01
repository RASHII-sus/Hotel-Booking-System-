$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

Write-Host "Starting Python Flask API (http://127.0.0.1:5000)..." -ForegroundColor Cyan
$Backend = Start-Process python -ArgumentList "run.py" -WorkingDirectory (Join-Path $Root "backend") -PassThru

try {
    Write-Host "Starting Vite Dev Server (http://localhost:5173)..." -ForegroundColor Cyan
    Set-Location (Join-Path $Root "frontend")
    npm run dev
}
finally {
    if ($Backend -and -not $Backend.HasExited) {
        Stop-Process -Id $Backend.Id -Force -ErrorAction SilentlyContinue
    }
}
