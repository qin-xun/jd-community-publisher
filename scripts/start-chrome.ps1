# ============================================================
# JD Community Publisher - Chrome CDP Launcher (Windows PowerShell)
#
# Starts Chrome with remote debugging enabled for Playwright CDP.
# Idempotent - safe to run multiple times.
#
# Usage:
#   .\scripts\start-chrome.ps1              # Visible window (recommended for first login)
#   .\scripts\start-chrome.ps1 -Headless    # Headless mode
#   .\scripts\start-chrome.ps1 -Stop        # Stop managed Chrome
#
# Environment variables (.env file auto-loaded):
#   CDP_PORT        Debug port (default: 9222)
#   CHROME_PATH     Custom Chrome path (default: auto-detect)
#   CHROME_PROFILE  Profile directory (default: $env:USERPROFILE\.chrome-debug-profile)
#   PROXY_SERVER    HTTP/SOCKS5 proxy
#   JD_URL          Target URL (default: https://jdjr.jd.com/)
# ============================================================

param(
    [switch]$Headless,
    [switch]$Stop
)

$ErrorActionPreference = "Stop"

# -- Load .env file --
$ProjectDir = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$EnvFile = Join-Path $ProjectDir ".env"
if (Test-Path $EnvFile) {
    Get-Content $EnvFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and $line -notmatch '^\s*#' -and $line -match '(.+?)=(.+)') {
            $key = $Matches[1].Trim()
            $val = $Matches[2].Trim()
            $val = [Environment]::ExpandEnvironmentVariables($val)
            [Environment]::SetEnvironmentVariable($key, $val, "Process")
        }
    }
}

# -- Configuration --
$CDP_PORT     = if ($env:CDP_PORT) { [int]$env:CDP_PORT } else { 9222 }
$PROFILE_DIR  = if ($env:CHROME_PROFILE) { $env:CHROME_PROFILE } else { "$env:USERPROFILE\.chrome-debug-profile" }
$JD_URL       = if ($env:JD_URL) { $env:JD_URL } else { "https://jdjr.jd.com/" }
$PROXY_SERVER = if ($env:PROXY_SERVER) { $env:PROXY_SERVER } else { "" }
$CHROME_PID_FILE = Join-Path $env:TEMP "jd-chrome-debug.chrome.pid"

# -- Stop mode: only kill the Chrome we launched --
function Stop-ManagedChrome {
    if (-not (Test-Path $CHROME_PID_FILE)) { return $false }
    $managedPid = Get-Content $CHROME_PID_FILE -ErrorAction SilentlyContinue | Select-Object -First 1
    $stopped = $false
    if ($managedPid) {
        $proc = Get-Process -Id $managedPid -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName -match "chrome") {
            Write-Host "[INFO] Stopping managed Chrome (PID $managedPid)..."
            Stop-Process -Id $managedPid -Force -ErrorAction SilentlyContinue
            $stopped = $true
        }
    }
    Remove-Item $CHROME_PID_FILE -Force -ErrorAction SilentlyContinue
    return $stopped
}

if ($Stop) {
    if (Stop-ManagedChrome) {
        Start-Sleep -Seconds 2
        Write-Host "[OK] Managed Chrome stopped"
    } else {
        Write-Host "[INFO] No managed Chrome running - nothing to stop"
    }
    exit 0
}

# -- Auto-detect Chrome path --
function Find-Chrome {
    if ($env:CHROME_PATH -and (Test-Path $env:CHROME_PATH)) {
        return $env:CHROME_PATH
    }
    $candidates = @(
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
        "$env:ProgramFiles\Chromium\Application\chrome.exe"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { return $c }
    }
    return $null
}

$CHROME_PATH = Find-Chrome
if (-not $CHROME_PATH) {
    Write-Host "[ERROR] Chrome not found." -ForegroundColor Red
    Write-Host "  Install Chrome from https://www.google.com/chrome/"
    Write-Host "  Or set CHROME_PATH in .env to your chrome.exe location"
    exit 1
}
Write-Host "[INFO] Chrome: $CHROME_PATH"

# -- Skip if already running --
try {
    $null = Invoke-WebRequest -Uri "http://127.0.0.1:$CDP_PORT/json/version" -TimeoutSec 2 -UseBasicParsing
    Write-Host "[OK] Chrome CDP already running on port $CDP_PORT"
    exit 0
} catch {}

# -- Clean up leftover managed Chrome --
if (Stop-ManagedChrome) {
    Start-Sleep -Seconds 3
}

# -- Prepare profile directory --
if (-not (Test-Path $PROFILE_DIR)) {
    New-Item -ItemType Directory -Path $PROFILE_DIR -Force | Out-Null
    Write-Host "[INFO] Created profile: $PROFILE_DIR"
}

# Clean lock files
@("SingletonLock", "SingletonSocket", "SingletonCookie", "Lockfile") | ForEach-Object {
    $lp = Join-Path $PROFILE_DIR $_
    if (Test-Path $lp) { Remove-Item $lp -Force -ErrorAction SilentlyContinue }
}

# -- Chrome launch arguments --
$ChromeArgs = @(
    "--remote-debugging-port=$CDP_PORT",
    "--remote-debugging-address=127.0.0.1",
    "--user-data-dir=`"$PROFILE_DIR`"",
    "--disable-features=OptimizationHints,Translate,HttpsUpgrades",
    "--disable-background-networking",
    "--disable-client-side-phishing-detection",
    "--disable-field-trial-config",
    "--disable-component-update",
    "--disable-sync",
    "--disable-extensions",
    "--disable-default-apps",
    "--disable-breakpad",
    "--disable-hang-monitor",
    "--disable-popup-blocking",
    "--disable-renderer-backgrounding",
    "--no-first-run",
    "--no-default-browser-check",
    "--noerrdialogs",
    "--hide-scrollbars",
    "--mute-audio",
    "--disable-dev-shm-usage"
)

if ($PROXY_SERVER) {
    $ChromeArgs += "--proxy-server=$PROXY_SERVER"
    Write-Host "[INFO] Proxy: $PROXY_SERVER"
}

# -- Launch Chrome --
if ($Headless) {
    $ChromeArgs += @("--headless=new", "--disable-gpu", "--window-size=1920,1080")
    Write-Host "[INFO] Starting Chrome in headless mode..."
} else {
    Write-Host "[INFO] Starting Chrome with visible window..."
    Write-Host ""
    Write-Host "  In the Chrome window that opens:" -ForegroundColor Yellow
    Write-Host "    1. Navigate to https://jdjr.jd.com/ if not auto-opened"
    Write-Host "    2. Log in to your JD account"
    Write-Host "    3. Open the fund community (基金圈) page"
    Write-Host "    4. Keep Chrome running - this script will exit but Chrome stays open"
    Write-Host ""
}

$chromeProc = Start-Process -FilePath $CHROME_PATH -ArgumentList "$ChromeArgs $JD_URL" -PassThru
Set-Content -Path $CHROME_PID_FILE -Value $chromeProc.Id

# -- Wait for CDP port --
Write-Host -NoNewline "[WAIT] Waiting for CDP port..."
for ($i = 1; $i -le 30; $i++) {
    Start-Sleep -Seconds 1
    try {
        $null = Invoke-WebRequest -Uri "http://127.0.0.1:$CDP_PORT/json/version" -TimeoutSec 2 -UseBasicParsing
        Write-Host " READY"
        break
    } catch { Write-Host -NoNewline "." }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Chrome CDP: http://127.0.0.1:$CDP_PORT"
Write-Host "  Target:     $JD_URL"
Write-Host "  Ready for JD Community Publisher!"
Write-Host "================================================" -ForegroundColor Cyan
