@echo off
echo Starting FEAP E-commerce Development Environment...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH
    echo Please install Java 21 and try again
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js 18+ and try again
    pause
    exit /b 1
)

REM Start MySQL (if using XAMPP)
echo Starting MySQL...
net start mysql >nul 2>&1

REM Install frontend dependencies if needed
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    npm install
    cd ..
)

REM Start backend in a new window
echo Starting Spring Boot backend...
start "FEAP Backend" cmd /k "mvn spring-boot:run"

REM Wait a bit for backend to start
timeout /t 5 /nobreak >nul

REM Start frontend in a new window
echo Starting Next.js frontend...
start "FEAP Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo FEAP Development Environment Started!
echo ========================================
echo Backend: http://localhost:8080/api
echo Frontend: http://localhost:3001
echo.
echo Press any key to stop all services...
pause >nul

REM Stop services
echo Stopping services...
taskkill /f /im "java.exe" >nul 2>&1
taskkill /f /im "node.exe" >nul 2>&1

echo Services stopped.
pause