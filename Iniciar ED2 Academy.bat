@echo off
chcp 65001 >nul
title ED2 Academy
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao foi encontrado. Instale a versao LTS em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)
node servidor\servidor.mjs --abrir
if errorlevel 1 pause
