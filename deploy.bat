@echo off
title First Optic - deploy to Vercel
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install it from https://nodejs.org then run this again.
  pause
  exit /b
)
echo.
echo   Step 1: signing in to Vercel. Your browser may open.
echo.
call npx --yes vercel@latest whoami
if errorlevel 1 call npx --yes vercel@latest login
if errorlevel 1 goto fail
echo.
echo   Step 2: putting the site online...
echo.
call npx --yes vercel@latest deploy --prod --yes
if errorlevel 1 goto fail
echo.
echo   Done. Share the SHORT address, like first-optic-online.vercel.app
echo   The long one with random letters can ask visitors to log in.
echo   To update the site later, run this file again.
echo.
pause
exit /b
:fail
echo.
echo   It did not finish. Take a screenshot of this window and send it to Claude.
pause
