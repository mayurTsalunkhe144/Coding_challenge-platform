@echo off
echo Starting Code Execution Engine...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

REM Build and start the container
echo Building Docker image...
docker-compose build

echo Starting container...
docker-compose up -d

echo.
echo Code Execution Engine is starting...
echo Health check: http://localhost:8000/
echo API docs: http://localhost:8000/docs
echo.

REM Wait a moment and check if container is running
timeout /t 5 /nobreak >nul
docker-compose ps

echo.
echo To stop the engine, run: docker-compose down
pause