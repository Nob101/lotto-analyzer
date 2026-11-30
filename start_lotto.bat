
:: This file serves as a desktop shortcut to start the program

@echo off
echo Starte Lotto Analyzer...

::FIX: Automatically changes to the directory where this .bat file is located (Windows quirk)
cd /d "%~dp0"

npm start
pause
