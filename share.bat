@echo off
title First Optic - share link
cd /d "%~dp0"
set PORT=4780
set NO_OPEN=1
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install it from https://nodejs.org then run this again.
  pause
  exit /b
)
set "CF=cloudflared"
where cloudflared >nul 2>nul
if not errorlevel 1 goto run
if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" goto x86
if exist "%ProgramFiles%\cloudflared\cloudflared.exe" goto x64
echo Installing Cloudflare Tunnel, one time only...
winget install --id Cloudflare.cloudflared -e
if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" goto x86
if exist "%ProgramFiles%\cloudflared\cloudflared.exe" goto x64
echo.
echo If the install finished, close this window and double-click share.bat again.
pause
exit /b
:x86
set "CF=%ProgramFiles(x86)%\cloudflared\cloudflared.exe"
goto run
:x64
set "CF=%ProgramFiles%\cloudflared\cloudflared.exe"
:run
start "First Optic server" /min node serve.mjs
echo.
echo   Your link appears below. It ends in  .trycloudflare.com
echo   Send it to your friends. Keep this window and the computer on.
echo.
"%CF%" tunnel --url http://localhost:%PORT%
pause
