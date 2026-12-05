@echo off
chcp 65001 >nul
title Classroom Duty Quest RPG • ม.2/3

echo ========================================================
echo   ⚔️ Classroom Duty Quest RPG • ม.2/3 (เพาะพันธุ์ปัญญา)
echo   กำลังเปิดใช้งานในโหมดแอปพลิเคชัน (Desktop App Mode)...
echo ========================================================

set "CURRENT_DIR=%~dp0"
set "HTML_FILE=%CURRENT_DIR%index.html"

:: ตรวจสอบ Microsoft Edge เพื่อเปิดใน App Mode
where msedge >nul 2>&1
if %errorlevel% equ 0 (
    start "" msedge --app="file:///%HTML_FILE%" --window-size=1366,850
    exit
)

:: ตรวจสอบ Google Chrome
where chrome >nul 2>&1
if %errorlevel% equ 0 (
    start "" chrome --app="file:///%HTML_FILE%" --window-size=1366,850
    exit
)

:: หากไม่มีให้เปิดด้วยเบราว์เซอร์เริ่มต้น
start "" "%HTML_FILE%"
exit
