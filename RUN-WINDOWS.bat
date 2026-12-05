@echo off
setlocal EnableExtensions
title Easy Silk Route BD - Local Shop
cd /d "%~dp0"

set "LOG=%~dp0npm-install.log"
set "NPM=npm.cmd"

echo ============================================
echo   Easy Silk Route BD - Windows starter
echo ============================================
echo.

if not exist "package.json" (
  echo [ERROR] package.json was not found next to this file.
  echo Right-click the downloaded ZIP -^> "Extract All..." -^> open the
  echo extracted folder, then double-click RUN-WINDOWS.bat again.
  echo.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found.
  echo Install Node.js 22 LTS from https://nodejs.org
  echo Then restart this window and try again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=1 delims=v." %%A in ('node -v') do set "NODE_MAJOR=%%A"
echo Node.js version:
node -v
if %NODE_MAJOR% GEQ 24 (
  echo.
  echo [NOTE] Node 24+ is very new. If install keeps failing, install
  echo        Node.js 22 LTS from https://nodejs.org and try again.
)
echo.

echo Project folder: %CD%
echo If this folder is inside OneDrive, Desktop or has spaces/braces,
echo consider moving it to C:\projects\easy-silk-route for best results.
echo.

if exist "node_modules" goto :startdev

echo Installing packages. This only happens once and can take a few minutes.
echo Please keep this window open...
echo.

call %NPM% install --no-audit --no-fund > "%LOG%" 2>&1
if not errorlevel 1 goto :installed

echo First attempt failed. Trying again with the public npm registry...
call %NPM% install --no-audit --no-fund --registry=https://registry.npmjs.org/ > "%LOG%" 2>&1
if not errorlevel 1 goto :installed

echo Second attempt failed. Trying the Asia mirror registry...
call %NPM% install --no-audit --no-fund --registry=https://registry.npmmirror.com/ > "%LOG%" 2>&1
if not errorlevel 1 goto :installed

echo.
echo [ERROR] npm install failed. The full error is saved here:
echo   %LOG%
echo.
echo The MOST IMPORTANT part is the FIRST lines of that file,
echo not the last ones. Open it with Notepad and read the top.
echo.
echo Common fixes:
echo   1. Install Node.js 22 LTS from https://nodejs.org
echo   2. Move the project to C:\projects\easy-silk-route
echo   3. Check your internet / VPN / proxy
echo   4. Delete node_modules and package-lock.json, then try again
echo.
start "" notepad "%LOG%"
pause
exit /b 1

:installed
echo Packages installed successfully.
echo.

:startdev
echo Starting the shop and opening your browser...
echo If the browser does not open, visit: http://localhost:5173
echo Press Ctrl+C in this window to stop the shop.
echo.
start "" cmd /c "timeout /t 5 >nul & start http://localhost:5173"
call %NPM% run dev

echo.
echo The shop has stopped. You can close this window.
pause
