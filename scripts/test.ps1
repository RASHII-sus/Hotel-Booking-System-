$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

Write-Host "==> Running Backend Test Suite..." -ForegroundColor Cyan
Set-Location (Join-Path $Root "backend")
python -m unittest discover -s tests -v

Write-Host "`n==> Building React Production Bundle..." -ForegroundColor Cyan
Set-Location (Join-Path $Root "frontend")
npm run build

Write-Host "`nAll checks passed." -ForegroundColor Green
