@echo off
set "file=C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx"

:: Read the file and replace line 50
powershell -Command "Get-Content '%file%' | Select-Object -Index 49"

:: Create a new version with the fix
powershell -Command "$lines = Get-Content '%file%'; $lines[49] = '          .map((value) => `\"${String(value ?? \"\").replace(/\"/g, \"\"\")}\"`); Set-Content '%file%' $lines; Write-Host 'Done'"