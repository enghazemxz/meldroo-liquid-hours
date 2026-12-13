@echo off
cd /d "%~dp0"
python build.py && python render.py
pause
