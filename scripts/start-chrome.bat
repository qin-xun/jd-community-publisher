@echo off
REM JD Community Publisher - Chrome CDP Quick Start (Windows)
REM
REM Starts Chrome with remote debugging enabled on port 9222 (default).
REM Chrome will open https://jdjr.jd.com/ automatically.
REM
REM Usage:
REM   start-chrome.bat              Start Chrome with visible window
REM   start-chrome.bat --headless   Start Chrome in headless mode
REM   start-chrome.bat --stop       Stop the managed Chrome instance
REM
REM Environment variables (optional, set in .env or system env):
REM   CDP_PORT        Debug port (default: 9222)
REM   CHROME_PATH     Custom Chrome executable path
REM   CHROME_PROFILE  Profile directory (default: %USERPROFILE%\.chrome-debug-profile)
REM   PROXY_SERVER    HTTP/SOCKS5 proxy (e.g. http://127.0.0.1:7890)

powershell -ExecutionPolicy Bypass -File "%~dp0start-chrome.ps1" %*
