@echo off
REM Fix for 'adb not recognized' error
REM This script adds the Android Platform Tools to PATH temporarily

set "ANDROID_SDK_ROOT=C:\Users\OG07\AppData\Local\Android\Sdk"
set "PATH=%PATH%;%ANDROID_SDK_ROOT%\platform-tools;%ANDROID_SDK_ROOT%\cmdline-tools\latest\bin"

echo ==========================================
echo      YourTicket: Run Android (Fixed ADB)
echo ==========================================
echo.
echo [1/3] Verifying ADB...
where adb
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Could not find ADB. check your SDK path.
    pause
    exit /b
)

echo.
echo [2/3] Starting ADB Server...
adb start-server

echo.
echo [3/3] Building & Running App...
echo (Make sure your Emulator is OPEN or a Device is CONNECTED)
echo.
call npx react-native run-android --active-arch-only

pause
