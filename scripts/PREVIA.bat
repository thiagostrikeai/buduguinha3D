@echo off
REM Abre a previa do video no navegador (arraste a barra para ver qualquer segundo; Tocar toca com a voz).
REM Uso: PREVIA.bat "C:\caminho\da\pasta\do\video"
cd /d "%~dp0"
if not exist node_modules call npm install
start "" cmd /c "timeout /t 3 >nul & start http://127.0.0.1:8777/motor/index.html?assets=/assets^&projeto=/projeto"
node grava.mjs "%~1" --servir --porta 8777
