@echo off
REM Grava o video inteiro e mixa voz + efeitos. Uso: GRAVAR.bat "C:\caminho\da\pasta\do\video"
cd /d "%~dp0"
if not exist node_modules call npm install
node grava.mjs "%~1" || goto erro
python mixa.py "%~1" || goto erro
echo.
echo PRONTO
pause
exit /b 0
:erro
echo DEU ERRO - veja a mensagem acima
pause
