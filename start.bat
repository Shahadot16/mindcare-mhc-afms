@echo off
setlocal EnableExtensions
title MindCare - Start
cd /d "%~dp0"

set "API_PORT=5050"
set "WEB_PORT=5180"
set "URL=http://localhost:%WEB_PORT%"

echo ============================================================
echo   MindCare MHC-AFMS  -  one-click development start
echo ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [X] Node.js was not found. Install Node.js 20 or newer and run this file again.
  goto :fail
)

if not exist "node_modules" (
  echo [*] Installing root packages ...
  call npm install
  if errorlevel 1 goto :npmfail
)
if not exist "backend\node_modules" (
  echo [*] Installing backend packages ...
  call npm install --prefix backend
  if errorlevel 1 goto :npmfail
)
if not exist "frontend\node_modules" (
  echo [*] Installing frontend packages ...
  call npm install --prefix frontend
  if errorlevel 1 goto :npmfail
)

if not exist "backend\.env" (
  echo [*] First run: creating backend\.env from backend\.env.example ...
  copy /y "backend\.env.example" "backend\.env" >nul
)

rem Local MongoDB check, skipped when backend\.env points to Atlas (mongodb+srv).
findstr /B /C:"MONGO_URI=mongodb+srv" "backend\.env" >nul 2>&1
if not errorlevel 1 goto :mongook
call :isListening 27017
if "%LISTENING%"=="0" (
  echo [X] MongoDB is not running on port 27017. Start the MongoDB service, or put an Atlas URI in backend\.env.
  goto :fail
)
:mongook

echo [*] Loading demo data if the database is empty ...
call npm run seed --prefix backend
if errorlevel 1 (
  echo [X] Seeding failed. Check the MongoDB connection and backend\.env.
  goto :fail
)

call :isListening %API_PORT%
if "%LISTENING%"=="1" (
  echo [i] Something is already listening on port %API_PORT% - reusing it.
) else (
  echo [*] Starting API on port %API_PORT% ...
  start "MindCare API" /D "%~dp0backend" cmd /k "npm run dev"
)

call :isListening %WEB_PORT%
if "%LISTENING%"=="1" (
  echo [i] Something is already listening on port %WEB_PORT% - reusing it.
) else (
  echo [*] Starting web app on port %WEB_PORT% ...
  start "MindCare Web" /D "%~dp0frontend" cmd /k "npm run dev"
)

echo.
echo [*] Waiting for both servers to answer...
set /a tries=0
:wait
set /a tries+=1
set "READY=1"
call :isListening %API_PORT%
if "%LISTENING%"=="0" set "READY=0"
call :isListening %WEB_PORT%
if "%LISTENING%"=="0" set "READY=0"
if "%READY%"=="1" goto :ready
if %tries% GEQ 60 goto :timeout
ping -n 3 127.0.0.1 >nul
goto :wait

:ready
echo.
echo ============================================================
echo   READY
echo ------------------------------------------------------------
echo   Web app   : %URL%
echo   API       : http://localhost:%API_PORT%
echo   Demo users: admin@hospital.com / doctor@hospital.com /
echo               staff@hospital.com / patient@hospital.com
echo   Passwords : see README.md "Demo accounts"
echo ------------------------------------------------------------
echo   Stop everything with stop.bat
echo ============================================================
echo.
start "" "%URL%"
goto :eof

:npmfail
echo [X] npm install failed. Fix the error above and try again.
goto :fail

:timeout
echo.
echo [X] The servers did not come up in time. Check the "MindCare API" and "MindCare Web" windows.
goto :fail

:fail
echo.
pause
exit /b 1

:isListening
set "LISTENING=0"
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%~1 .*LISTENING"') do set "LISTENING=1"
exit /b 0
