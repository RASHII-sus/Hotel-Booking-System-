$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Source = Join-Path $Root "scripts\launcher\Program.cs"
$OutputExe = Join-Path $Root "GrandHorizonHotel.exe"

$Csc = Get-ChildItem "C:\Windows\Microsoft.NET\Framework64\v4*\csc.exe" -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty FullName

if (-not $Csc) {
    $Csc = Get-ChildItem "C:\Windows\Microsoft.NET\Framework\v4*\csc.exe" -ErrorAction SilentlyContinue |
        Select-Object -First 1 -ExpandProperty FullName
}

if (-not $Csc) {
    throw "Could not locate .NET Framework csc.exe compiler."
}

Write-Host "Compiling $OutputExe using $Csc..." -ForegroundColor Cyan
& $Csc /nologo /target:winexe /optimize+ /out:"$OutputExe" `
    /reference:System.dll `
    /reference:System.Drawing.dll `
    /reference:System.Windows.Forms.dll `
    "$Source"

if ($LASTEXITCODE -ne 0) {
    throw "csc.exe failed with exit code $LASTEXITCODE"
}

Write-Host "Built $OutputExe successfully." -ForegroundColor Green
