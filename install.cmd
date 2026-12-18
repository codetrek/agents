@echo off
setlocal
if not "%~2"=="" (
    >&2 echo Usage: install.cmd [checkout-directory]
    exit /b 2
)

set "AGENTS_CHECKOUT=%USERPROFILE%\.agents"
if not "%~1"=="" set "AGENTS_CHECKOUT=%~f1"
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "$p = [System.IO.Path]::GetFullPath($env:AGENTS_CHECKOUT); $parent = Split-Path -Parent $p; $leaf = Split-Path -Leaf $p; if ((Test-Path -LiteralPath $p) -or ($null -ne (Get-Item -LiteralPath $p -Force -ErrorAction SilentlyContinue)) -or ($parent -and (Test-Path -LiteralPath $parent) -and ($null -ne (Get-ChildItem -LiteralPath $parent -Force -Filter $leaf -ErrorAction SilentlyContinue | Where-Object { $_.Name -ieq $leaf })))) { exit 10 } exit 0"
if %errorlevel% equ 10 (
    >&2 echo Checkout path already exists: "%AGENTS_CHECKOUT%"
    exit /b 1
)
if not %errorlevel% equ 0 exit /b %errorlevel%

git clone -- https://github.com/codetrek/agents.git "%AGENTS_CHECKOUT%" || exit /b 1
call "%AGENTS_CHECKOUT%\setup.cmd"
exit /b %errorlevel%
