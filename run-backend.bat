@echo off
echo Starting FEAP Backend...

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Java is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if target directory exists
if not exist "target" (
    echo Target directory not found. Building project...
    
    REM Try to find Maven
    where mvn >nul 2>&1
    if %errorlevel% neq 0 (
        echo Maven not found in PATH. Trying alternative locations...
        
        if exist "C:\apache-maven-3.9.6\bin\mvn.cmd" (
            set "MAVEN_CMD=C:\apache-maven-3.9.6\bin\mvn.cmd"
        ) else if exist "C:\Program Files\Apache\Maven\bin\mvn.cmd" (
            set "MAVEN_CMD=C:\Program Files\Apache\Maven\bin\mvn.cmd"
        ) else (
            echo Maven not found. Please install Maven or build the project manually.
            echo You can download Maven from: https://maven.apache.org/download.cgi
            pause
            exit /b 1
        )
    ) else (
        set "MAVEN_CMD=mvn"
    )
    
    echo Building with Maven...
    "%MAVEN_CMD%" clean package -DskipTests
    
    if %errorlevel% neq 0 (
        echo Build failed!
        pause
        exit /b 1
    )
)

REM Find the JAR file
for %%f in (target\*.jar) do (
    if not "%%f"=="target\*jar" (
        set "JAR_FILE=%%f"
        goto :found_jar
    )
)

echo JAR file not found in target directory
pause
exit /b 1

:found_jar
echo Starting Spring Boot application: %JAR_FILE%
java -jar "%JAR_FILE%"

pause