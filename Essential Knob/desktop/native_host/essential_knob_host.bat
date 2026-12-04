@echo off
setlocal
set "HOST_DIR=%~dp0"
for %%I in ("%HOST_DIR%..\..") do set "ROOT_DIR=%%~fI"
set "VENV_PY=%ROOT_DIR%\.venv\Scripts\python.exe"
if exist "%VENV_PY%" (
    "%VENV_PY%" -u "%HOST_DIR%essential_knob_host.py" %*
) else (
    python -u "%HOST_DIR%essential_knob_host.py" %*
)
exit /b %ERRORLEVEL%
