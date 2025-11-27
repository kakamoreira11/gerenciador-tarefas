@echo off
rem Run script: builds jar if missing and starts app in background, logs to logs/app.log
if not exist build\libs\gerenciador-tarefas-0.0.1-SNAPSHOT.jar (
  echo JAR not found, building with Gradle...
  call gradlew.bat bootJar || (echo Build failed && exit /b 1)
)

if not exist logs mkdir logs

echo Starting gerenciador-tarefas (background)...
start "" /B java -jar "build\libs\gerenciador-tarefas-0.0.1-SNAPSHOT.jar" > logs\app.log 2>&1
timeout /T 2 >nul

rem show listener PID for port 8091 if available
for /f "tokens=5" %%a in ('netstat -aon ^| findstr 8091 ^| findstr LISTENING') do set PID=%%a
if defined PID (
  echo Application started and listening on port 8091 (PID=%PID%)
  echo Logs: logs\app.log
) else (
  echo Failed to detect a process listening on 8091. Check logs at logs\app.log
)

exit /b 0
