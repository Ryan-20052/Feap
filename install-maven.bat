@echo off
echo Installing Apache Maven...

REM Create tools directory
if not exist "C:\tools" mkdir "C:\tools"

REM Download Maven (using PowerShell)
echo Downloading Maven 3.9.6...
powershell -Command "Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile 'C:\tools\maven.zip'"

REM Extract Maven
echo Extracting Maven...
powershell -Command "Expand-Archive -Path 'C:\tools\maven.zip' -DestinationPath 'C:\tools' -Force"

REM Rename folder
if exist "C:\tools\apache-maven-3.9.6" (
    if exist "C:\tools\maven" rmdir /s /q "C:\tools\maven"
    ren "C:\tools\apache-maven-3.9.6" "maven"
)

REM Add to PATH for current session
set "PATH=%PATH%;C:\tools\maven\bin"

REM Add to system PATH permanently
echo Adding Maven to system PATH...
powershell -Command "[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';C:\tools\maven\bin', 'Machine')"

REM Clean up
del "C:\tools\maven.zip"

echo Maven installation completed!
echo Please restart your command prompt or run: refreshenv
echo Then test with: mvn --version

pause