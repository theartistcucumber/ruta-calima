@echo off
chcp 65001 >nul
title Ruta Calima
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Falta Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este archivo.
  echo.
  pause
  exit /b 1
)
if not exist node_modules (
  echo  Preparando el juego por primera vez...
  call npm install --no-fund --no-audit || (pause & exit /b 1)
)
if not exist dist\index.html (
  echo  Construyendo el juego...
  call npm run build || (pause & exit /b 1)
)
node server.mjs --abrir
pause
