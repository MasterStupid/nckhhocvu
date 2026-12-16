@echo off
setlocal EnableExtensions
chcp 65001 >nul 2>nul
set "PYTHONUTF8=1"
set "PYTHONIOENCODING=utf-8"
cd /d "%~dp0"

set "PYTHON_EXE=%LocalAppData%\Python\pythoncore-3.14-64\python.exe"
if exist "%PYTHON_EXE%" goto start

set "PYTHON_EXE="
for /f "delims=" %%P in ('where python 2^>nul') do if not defined PYTHON_EXE set "PYTHON_EXE=%%P"
if not defined PYTHON_EXE goto no_python

:start
rem Auto-enable Hybrid E5-Small semantic retrieval when the model weights are
rem already cached locally; fall back to instant offline BM25 only when uncached.
if not defined HV_SEMANTIC (
    for /f "usebackq delims=" %%S in (`"%PYTHON_EXE%" -c "import pathlib; h=pathlib.Path.home()/'.cache/huggingface/hub'; m=pathlib.Path('data/models'); ok=any(p.exists() for p in [m/'multilingual-e5-small', h/'models--intfloat--multilingual-e5-small']); print('1' if ok else '0')" 2^>nul`) do set "HV_SEMANTIC=%%S"
)
if not defined HV_SEMANTIC set "HV_SEMANTIC=0"
if not defined HV_STORAGE_BACKEND set "HV_STORAGE_BACKEND=local"

rem Serve the compiled React Voice Assistant UI when available.
if not defined HV_UI_DIR (
    if exist "%~dp0artifacts\hocvu\dist\public\index.html" (
        set "HV_UI_DIR=%~dp0artifacts\hocvu\dist\public"
    )
)

rem If HV_API_TOKEN is not set in env or .env, generate a fresh local-only
rem session token so management APIs stay protected while demo starts in 1 click.
set "_HAS_ENV_TOKEN="
if defined HV_API_TOKEN set "_HAS_ENV_TOKEN=1"
if not defined _HAS_ENV_TOKEN if exist ".env" (
    for /f "tokens=1,* delims==" %%A in ('findstr /b /c:"HV_API_TOKEN=" .env 2^>nul') do (
        if not "%%~B"=="" set "_HAS_ENV_TOKEN=1"
    )
)
if not defined _HAS_ENV_TOKEN (
    for /f "usebackq delims=" %%T in (`"%PYTHON_EXE%" -c "import secrets; print(secrets.token_urlsafe(16))"`) do set "HV_API_TOKEN=%%T"
    echo ========================================================================
    echo [HocVu AI] Mat khau quan tri tam thoi cho phien local (/documents):
    echo   HV_API_TOKEN=%HV_API_TOKEN%
    echo (Dat HV_API_TOKEN trong tep .env neu ban muon giu mat khau co dinh)
    echo ========================================================================
)

echo Starting HocVu AI (RAG + Voice Assistant) at http://127.0.0.1:8000 ...
echo Keep this window open while using the project. Press Ctrl+C to stop.
"%PYTHON_EXE%" manage.py serve --open %*
if not errorlevel 1 goto end
echo.
echo Server could not start. For first-time setup run:
echo python -m pip install -r requirements.txt
pause
goto end

:no_python
echo Python was not found. Install Python 3.10 or newer.
pause

:end
endlocal
