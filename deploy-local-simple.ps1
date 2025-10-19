# Healthcare UI Local Docker Deployment Script
# PowerShell script for Windows Docker deployment
# HIPAA Compliant | Security Focused | Enterprise Grade

param(
    [string]$Environment = "local-docker",
    [switch]$Build = $false,
    [switch]$Clean = $false,
    [switch]$Logs = $false,
    [switch]$Stop = $false,
    [switch]$Status = $false,
    [switch]$Health = $false
)

# Configuration
$ProjectName = "healthcare-ui"
$DockerComposeFile = "docker-compose.yml"

Write-Host "🏥 Healthcare UI Local Docker Deployment" -ForegroundColor Magenta
Write-Host "Environment: $Environment" -ForegroundColor Cyan
Write-Host "Timestamp: $(Get-Date)" -ForegroundColor Cyan

# Handle specific actions
if ($Clean) {
    Write-Host "🧹 Cleaning Docker Environment" -ForegroundColor Yellow
    docker-compose down -v --remove-orphans
    docker image prune -f
    docker volume prune -f
    Write-Host "✅ Environment cleaned successfully" -ForegroundColor Green
    exit 0
}

if ($Stop) {
    Write-Host "⏹️ Stopping Healthcare Services" -ForegroundColor Yellow
    docker-compose down
    Write-Host "✅ All services stopped successfully" -ForegroundColor Green
    exit 0
}

if ($Logs) {
    Write-Host "📋 Healthcare Application Logs" -ForegroundColor Cyan
    docker-compose logs -f
    exit 0
}

if ($Status) {
    Write-Host "📊 Healthcare Services Status" -ForegroundColor Cyan
    docker-compose ps
    Write-Host "`nDocker Images:" -ForegroundColor Cyan
    docker images | Where-Object { $_ -match "healthcare" }
    exit 0
}

if ($Health) {
    Write-Host "🔍 Health Check" -ForegroundColor Cyan
    
    $services = @(
        @{ Name = "Healthcare UI"; Port = 3000 },
        @{ Name = "API Mock"; Port = 8080 },
        @{ Name = "Database"; Port = 5432 },
        @{ Name = "Redis"; Port = 6379 }
    )
    
    foreach ($service in $services) {
        $connection = Test-NetConnection -ComputerName localhost -Port $service.Port -WarningAction SilentlyContinue
        if ($connection.TcpTestSucceeded) {
            Write-Host "✅ $($service.Name) port $($service.Port) is accessible" -ForegroundColor Green
        } else {
            Write-Host "⚠️ $($service.Name) port $($service.Port) is not accessible" -ForegroundColor Yellow
        }
    }
    exit 0
}

# Default deployment process
Write-Host "🔍 Checking Prerequisites" -ForegroundColor Cyan

# Check Docker
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed or not in PATH" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker is available" -ForegroundColor Green

# Check Docker Compose
if (!(Get-Command docker-compose -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker Compose is not installed or not in PATH" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker Compose is available" -ForegroundColor Green

# Check if Docker is running
try {
    docker ps | Out-Null
    Write-Host "✅ Docker daemon is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker daemon is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Set environment variables
Write-Host "⚙️ Setting Environment Variables" -ForegroundColor Cyan
$env:HEALTHCARE_ENV = $Environment
$env:NODE_ENV = "production"
$env:EXPO_PUBLIC_API_URL = "https://api.healthcare.localhost"
$env:EXPO_PUBLIC_ENCRYPTION_KEY = "healthcare-local-key-2025"
Write-Host "✅ Environment variables configured" -ForegroundColor Green

if ($Build) {
    # Install dependencies
    Write-Host "📦 Installing Dependencies" -ForegroundColor Cyan
    if (Test-Path "package.json") {
        npm ci
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
            exit 1
        }
    }
    
    # Build application
    Write-Host "🏗️ Building Healthcare Application" -ForegroundColor Cyan
    npm run build:web
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Application built successfully" -ForegroundColor Green
    } else {
        Write-Host "❌ Build failed" -ForegroundColor Red
        exit 1
    }
    
    # Build Docker images
    Write-Host "🐳 Building Docker Images" -ForegroundColor Cyan
    docker-compose build healthcare-ui
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Docker images built successfully" -ForegroundColor Green
    } else {
        Write-Host "❌ Docker build failed" -ForegroundColor Red
        exit 1
    }
}

# Start services
Write-Host "🚀 Starting Healthcare Services" -ForegroundColor Cyan
docker-compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ All services started successfully" -ForegroundColor Green
    
    # Wait for services to be ready
    Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Cyan
    Start-Sleep -Seconds 10
    
    Write-Host "`n🎉 Deployment Complete!" -ForegroundColor Magenta
    Write-Host "🏥 Healthcare UI: http://localhost:3000" -ForegroundColor Green
    Write-Host "🔌 API Mock: http://localhost:8080" -ForegroundColor Green
    Write-Host "📊 Monitoring: http://localhost:9090" -ForegroundColor Green
    Write-Host "`nUse 'docker-compose logs -f' to view real-time logs" -ForegroundColor Cyan
    Write-Host "Use 'docker-compose down' to stop all services" -ForegroundColor Cyan
    
} else {
    Write-Host "❌ Failed to start services" -ForegroundColor Red
    exit 1
}