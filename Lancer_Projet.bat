@echo off
title FactureFlash - Lancement Local
cd /d "%~dp0"
echo ============================================
echo   FactureFlash - Factures & Devis PDF
echo ============================================
echo.
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERREUR] Node.js est requis pour lancer le serveur local.
  pause
  exit /b 1
)
echo Ouverture de http://localhost:4172 ...
start "" http://localhost:4172
npm.cmd start
