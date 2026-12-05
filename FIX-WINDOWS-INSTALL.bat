@echo off
setlocal EnableExtensions
title Easy Silk Route BD - Clean install fix
color 0F

echo ==========================================================
echo   EASY SILK ROUTE BD - CLEAN INSTALL FIX
echo   Fixes: EPERM / rmdir not permitted / spawnSync UNKNOWN
echo ==========================================================
echo.

REM ---------- Check we are in the right folder ----------
if not exist "package.json" (
  echo [STOP] package.json is missing in this folder.
  echo Right-click the ZIP -^> Extract All, open the extracted folder,
  echo then run this file again.
  echo.
  pause
  exit /b 1
)

set "SOURCE=%~dp0"
echo This folder:
echo %SOURCE%
echo.

REM ---------- Warn about spaces and parentheses ----------
echo %SOURCE% | find "(" >nul
if not errorlevel 1 goto :warnpath
echo %SOURCE% | find " " >nul
if not errorlevel 1 goto :warnpath
goto :checknode

:warnpath
echo [IMPORTANT] This folder path contains spaces or brackets.
echo Windows build tools fail on paths like "New folder (3)".
echo.
echo The safest fix is to copy this project to:  C:\projects\easy-silk-route
echo.
set /p "MOVE=NOW: copy the project there automatically? [Y/N]: "
if /i not "%MOVE%"=="Y" goto :continuehere
if not exist "C:\projects" mkdir "C:\projects" >nul 2>&1
if exist "C:\projects\easy-silk-route" (
  echo Removing old copy...
  rmdir /s /q "C:\projects\easy-silk-route" >nul 2>&1
)
echo Copying project files (without node_modules)...
mkdir "C:\projects\easy-silk-route" >nul 2>&1
robocopy "%SOURCE%." "C:\projects\easy-silk-route" /E /XD node_modules .git dist /NFL /NDL /NJH /NJS /NC /NS >nul
if errorlevel 8 (
  echo [ERROR] Could not copy the project. Copy the folder manually to C:\projects
  pause
  exit /b 1
)
echo Done. Relaunching the fix from the clean folder...
echo.
start "" cmd /k ""C:\projects\easy-silk-route\FIX-WINDOWS-INSTALL.bat""
exit /b 0

:continuehere
echo Continuing in the current folder. If install fails again, move it manually.

:checknode
where node >nul 2>nul
if errorlevel 1 (
  echo [STOP] Node.js is not installed. Install Node.js 22 LTS from https://nodejs.org
  pause
  exit /b 1
)
echo Node.js version:
node -v
echo.

REM ---------- Close apps that lock files ----------
echo Closing any running Node / dev servers that lock node_modules...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im esbuild.exe >nul 2>&1
timeout /t 2 >nul
echo.

REM ---------- Remove broken node_modules ----------
if exist "node_modules" (
  echo Removing old node_modules...
  rmdir /s /q "node_modules" >nul 2>&1
  if exist "node_modules" (
    echo Normal removal was blocked. Trying to take ownership...
    takeown /f "node_modules" /r /d y >nul 2>&1
    icacls "node_modules" /grant "%USERNAME%":F /t /q >nul 2>&1
    attrib -r -h -s "node_modules\*" /s /d >nul 2>&1
    rmdir /s /q "node_modules" >nul 2>&1
  )
  if exist "node_modules" (
    echo.
    echo [STOP] Windows will not let us delete node_modules.
    echo This is usually antivirus, OneDrive sync, or a terminal still open.
    echo.
    echo Do this:
    echo   1. Close VS Code and ALL black command windows.
    echo   2. Pause OneDrive sync / turn off real-time antivirus protection briefly.
    echo   3. Delete the node_modules folder in File Explorer.
    echo   4. Run FIX-WINDOWS-INSTALL.bat again.
    echo.
    pause
    exit /b 1
  )
  echo Removed.
)

if exist "package-lock.json" del /f /q "package-lock.json" >nul 2>&1

echo.
echo Clearing the npm download cache...
call npm.cmd cache clean --force >nul 2>&1
echo Creating the npm folders...
call npm.cmd config set registry https://registry.npmjs.org/ >nul 2>&1
echo.

echo Installing packages (this can take a few minutes)...
echo Full log: install-log.txt
echo.
call npm.cmd install --no-audit --no-fund --loglevel=warn > "install-log.txt" 2>&1
if not errorlevel 1 goto :success

echo.
echo First attempt failed. Retrying with the Asia mirror...
call npm.cmd install --no-audit --no-fund --registry=https://registry.npmmirror.com/ > "install-log.txt" 2>&1
if not errorlevel 1 goto :success

echo.
echo ==========================================================
echo   INSTALL STILL FAILED
echo ==========================================================
echo Full log saved to: install-log.txt (opening Notepad now)
echo.
echo Fastest alternative: open PREVIEW.html to use the shop now.
echo.
echo If the log mentions EPERM, EACCES or UNKNOWN:
echo   - Install Node.js 22 LTS (you are on 26)
echo   - Move the project to C:\projects\easy-silk-route
echo   - Allow the folder in antivirus and pause OneDrive sync
echo   - Restart the PC and try again
echo.
start "" notepad "install-log.txt"
pause
exit /b 1

:success
echo.
echo ==========================================================
echo   SUCCESS - packages installed
echo ==========================================================
echo Starting the shop...
echo.
echo Opening http://localhost:5173 in 5 seconds.
echo Press Ctrl+C in this window to stop the shop.
echo.
start "" cmd /c "timeout /t 5 >nul & start http://localhost:5173"
call npm.cmd run dev
echo.
echo The shop has stopped.
pause
