@echo off
setlocal
cd /d "%~dp0"

echo ===== 1/4: eski iqmath.zip o'chirilmoqda =====
if exist iqmath.zip del /f /q iqmath.zip

echo.
echo ===== 2/4: pnpm install =====
call npx pnpm install
if errorlevel 1 goto :error

echo.
echo ===== 3/4: pnpm build =====
call npx pnpm build
if errorlevel 1 goto :error

echo.
echo ===== 4/4: iqmath.zip tayyorlanmoqda =====
powershell -NoProfile -Command "Remove-Item .next\cache -Recurse -Force -ErrorAction SilentlyContinue; Compress-Archive -Path .next,public,package.json,pnpm-lock.yaml,next.config.mjs -DestinationPath iqmath.zip -Force"
if errorlevel 1 goto :error

echo.
echo Tayyor: %~dp0iqmath.zip
pause
exit /b 0

:error
echo.
echo XATOLIK: jarayon to'xtatildi, zip yaratilmadi.
pause
exit /b 1
