@echo off
setlocal EnableExtensions
title MindCare - Stop
cd /d "%~dp0"

set "API_PORT=5050"
set "WEB_PORT=5180"

echo ============================================================
echo   MindCare MHC-AFMS  -  stopping everything
echo ============================================================
echo.

call :killPort %API_PORT%
call :killPort %WEB_PORT%

rem The console windows started by start.bat outlive a killed listener - close them too.
call :closeWindow "MindCare API*"
call :closeWindow "MindCare Web*"

echo.
echo ============================================================
echo   DONE
echo ------------------------------------------------------------
call :isListening %API_PORT%
if "%LISTENING%"=="1" (echo   API : still up on %API_PORT% - see the error above) else (echo   API : stopped)
call :isListening %WEB_PORT%
if "%LISTENING%"=="1" (echo   Web : still up on %WEB_PORT% - see the error above) else (echo   Web : stopped)
echo   MongoDB is left running.
echo ============================================================
echo.
ping -n 4 127.0.0.1 >nul
exit /b 0

:killPort
set "FOUND=0"
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%~1 .*LISTENING"') do (
  set "FOUND=1"
  taskkill /F /T /PID %%p >nul 2>&1
  if not errorlevel 1 echo   - stopped process %%p listening on port %~1
)
if "%FOUND%"=="0" echo   - nothing was listening on port %~1
exit /b 0

:closeWindow
for /f "tokens=2" %%t in ('tasklist /fi "WINDOWTITLE eq %~1" /fo table /nh 2^>nul ^| findstr /R /C:"^cmd" ') do (
  taskkill /F /T /PID %%t >nul 2>&1
)
exit /b 0

:isListening
set "LISTENING=0"
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%~1 .*LISTENING"') do set "LISTENING=1"
exit /b 0
