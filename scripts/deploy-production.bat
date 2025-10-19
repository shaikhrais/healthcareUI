@echo off
REM ExpoJane Production Deployment Script for Windows
REM This script builds and deploys the ExpoJane application

echo 🚀 ExpoJane Production Deployment
echo ==================================

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️  No .env file found. Creating from template...
    copy .env.production.template .env
    echo ❌ Please update .env with your production values and run again
    exit /b 1
)

REM Check Docker is running
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running or not installed
    echo Please start Docker Desktop and try again
    exit /b 1
)

echo ✅ Docker is available

REM Check Docker Compose is available
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not available
    exit /b 1
)

echo ✅ Docker Compose is available

echo 🔨 Building Docker images...
docker-compose build --no-cache

if errorlevel 1 (
    echo ❌ Docker build failed
    exit /b 1
)

echo ✅ Docker images built successfully

echo 🚀 Starting services...
docker-compose down --remove-orphans
docker-compose up -d

echo ⏳ Waiting for services to start...
timeout /t 30 /nobreak >nul

echo 🏥 Running health checks...

REM Check backend health
curl -s -o nul -w "%%{http_code}" http://localhost:3001/health > temp_health.txt
set /p backend_health=<temp_health.txt
del temp_health.txt

if "%backend_health%"=="200" (
    echo ✅ Backend health check passed
) else (
    echo ❌ Backend health check failed (HTTP %backend_health%)
    echo Backend logs:
    docker-compose logs backend --tail=20
    exit /b 1
)

REM Check frontend health
curl -s -o nul -w "%%{http_code}" http://localhost:8080/health > temp_health.txt
set /p frontend_health=<temp_health.txt
del temp_health.txt

if "%frontend_health%"=="200" (
    echo ✅ Frontend health check passed
) else (
    echo ❌ Frontend health check failed (HTTP %frontend_health%)
    echo Frontend logs:
    docker-compose logs frontend --tail=20
    exit /b 1
)

echo.
echo 🎉 Deployment completed successfully!
echo ==================================
echo 🌐 Frontend: http://localhost:8080
echo 🔌 Backend API: http://localhost:3001
echo 📊 Backend Health: http://localhost:3001/health
echo 🗄️  Database Status: http://localhost:3001/health/db
echo.
echo 📝 Next Steps:
echo 1. Update DNS records to point to your server
echo 2. Configure SSL certificates
echo 3. Set up monitoring and alerting
echo 4. Configure backup strategies
echo.
echo 📋 Useful Commands:
echo • View logs: docker-compose logs -f
echo • Stop services: docker-compose down
echo • Restart services: docker-compose restart
echo • Update services: docker-compose pull ^&^& docker-compose up -d

pause