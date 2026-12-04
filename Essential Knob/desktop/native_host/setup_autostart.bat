@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0register_host.ps1" %*
if errorlevel 1 pause
