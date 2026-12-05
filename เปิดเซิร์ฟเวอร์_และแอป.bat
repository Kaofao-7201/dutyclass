@echo off
chcp 65001 >nul
title Classroom Duty Quest RPG Server & Launcher • ม.2/3

echo ========================================================
echo   ⚔️ Classroom Duty Quest RPG • ม.2/3 (เพาะพันธุ์ปัญญา)
echo   โครงงานเพาะพันธุ์ปัญญา (พพปญ Project)
echo ========================================================
echo.
echo กำลังเริ่มต้น Web Server เพื่อเปิดใช้งานแอปและรองรับ PWA...

cd /d "%~dp0"

:: รัน Python HTTP Server ในหน้าต่างใหม่แบบย่อ
start "DutyQuestRPG Server" /min python -m http.server 3000

:: รอเซิร์ฟเวอร์เริ่ม 1 วินาที
timeout /t 1 /nobreak >nul

echo.
echo 🟢 เซิร์ฟเวอร์พร้อมทำงานที่ http://localhost:3000
echo กำลังเปิดหน้าต่างแอปพลิเคชัน...

:: เปิด Microsoft Edge ใน App Mode
where msedge >nul 2>&1
if %errorlevel% equ 0 (
    start "" msedge --app="http://localhost:3000/index.html" --window-size=1366,850
    exit
)

:: เปิด Chrome ใน App Mode
where chrome >nul 2>&1
if %errorlevel% equ 0 (
    start "" chrome --app="http://localhost:3000/index.html" --window-size=1366,850
    exit
)

start "" "http://localhost:3000/index.html"
exit
