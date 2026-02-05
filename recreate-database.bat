@echo off
echo Recreating database feap_ecommerce...

"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p123456 -e "DROP DATABASE IF EXISTS feap_ecommerce; CREATE DATABASE feap_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

if %ERRORLEVEL% EQU 0 (
    echo Database recreated successfully!
    echo Starting backend to load data...
    timeout /t 3
) else (
    echo Failed to recreate database!
    pause
)
