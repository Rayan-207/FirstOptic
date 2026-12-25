@echo off
title First Optic - push to GitHub
cd /d "%~dp0"
set "REPO=https://github.com/Rayan-207/FirstOptic.git"
where git >nul 2>nul
if errorlevel 1 (
  echo Git is missing. Install it from https://git-scm.com/download/win then run this again.
  pause
  exit /b
)
if not exist ".git" git init
git config core.autocrlf false
git config user.name >nul 2>nul
if errorlevel 1 git config user.name "Rayan-207"
git config user.email >nul 2>nul
if errorlevel 1 git config user.email "Rayan-207@users.noreply.github.com"
git remote get-url origin >nul 2>nul
if errorlevel 1 (git remote add origin %REPO%) else (git remote set-url origin %REPO%)
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -m "Update First Optic website"
git branch -M main
echo.
echo   Connecting to GitHub. Your browser may ask you to sign in.
echo.
git fetch origin
if errorlevel 1 goto fail
git rev-parse --verify -q origin/main >nul
if errorlevel 1 goto push
git merge-base main origin/main >nul 2>nul
if not errorlevel 1 goto sync
echo.
echo   The repo already contains these files:
echo.
git ls-tree --name-only origin/main
echo.
echo   Press a key to add the website next to them. Nothing is deleted.
echo   If two files have the same name, the website's version is used and
echo   the old one stays in the history. To cancel, close this window.
pause >nul
git merge origin/main --allow-unrelated-histories -X ours --no-edit
if errorlevel 1 goto undo
goto push
:sync
git merge origin/main --no-edit
if errorlevel 1 goto undo
:push
git push -u origin main
if errorlevel 1 goto fail
echo.
echo   Done. Your code is on https://github.com/Rayan-207/FirstOptic
echo.
pause
exit /b
:undo
git merge --abort >nul 2>nul
:fail
echo.
echo   It did not finish. Take a screenshot of this window and send it to Claude.
pause
