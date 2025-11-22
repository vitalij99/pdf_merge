@echo off
setlocal

:: Отримуємо шлях до цієї папки (pdfs)
set PDF_DIR=%~dp0

:: Переходимо в корінь проєкту (один рівень вище)
cd /d "%PDF_DIR%\.."

:: Запускаємо merge-pdf.js з аргументом (папка pdfs)
node merge-pdf.js "%PDF_DIR%"

pause
