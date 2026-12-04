@echo off
rem Legt eine Verknuepfung "AP1 Pruefungskompass" auf dem Desktop und im Startmenue an
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\verknuepfung.ps1"
echo.
pause
