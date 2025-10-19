# Healthcare UI Local Docker Deployment Script
# PowerShell script for Windows Docker deployment
# HIPAA Compliant | Security Focused | Enterprise Grade

param(
    [Parameter(Mandatory=$false)]
    [string]$Environment = "local-docker",
    
    [Parameter(Mandatory=$false)]
    [switch]$Build = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Clean = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Logs = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Stop = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Status = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Health = $false
)

# Color functions for output
function Write-Success { param($Message) Write-Host "✅ $Message" -ForegroundColor Green }
function Write-Error { param($Message) Write-Host "❌ $Message" -ForegroundColor Red }
function Write-Warning { param($Message) Write-Host "⚠️ $Message" -ForegroundColor Yellow }
function Write-Info { param($Message) Write-Host "ℹ️ $Message" -ForegroundColor Cyan }
function Write-Header { param($Message) Write-Host "`n🏥 $Message" -ForegroundColor Magenta }

# Configuration
$ProjectName = "healthcare-ui"
$DockerComposeFile = "docker-compose.yml"
$LogFile = "deployment-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"

# Functions
function Test-Prerequisites {
    Write-Header "Checking Prerequisites"
    
    # Check Docker
    if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error "Docker is not installed or not in PATH"
        exit 1
    }
    Write-Success "Docker is available"
    
    # Check Docker Compose
    if (!(Get-Command docker-compose -ErrorAction SilentlyContinue)) {
        Write-Error "Docker Compose is not installed or not in PATH"
        exit 1
    }
    Write-Success "Docker Compose is available"
    
    # Check if Docker is running
    try {
        docker ps | Out-Null
        Write-Success "Docker daemon is running"
    } catch {
        Write-Error "Docker daemon is not running. Please start Docker Desktop."
        exit 1
    }
    
    # Check Node.js (for build process)
    if (!(Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Warning "Node.js not found. Build process may fail."
    } else {
        $nodeVersion = node --version
        Write-Success "Node.js version: $nodeVersion"
    }
    
    # Check if docker-compose.yml exists
    if (!(Test-Path $DockerComposeFile)) {
        Write-Error "Docker Compose file not found: $DockerComposeFile"
        exit 1
    }
    Write-Success "Docker Compose configuration found"
}

function Set-Environment {
    Write-Header "Setting Environment Variables"
    
    $env:HEALTHCARE_ENV = $Environment
    $env:NODE_ENV = "production"
    $env:EXPO_PUBLIC_API_URL = "https://api.healthcare.localhost"
    $env:EXPO_PUBLIC_ENCRYPTION_KEY = "healthcare-local-key-2025"
    
    Write-Info "Environment: $Environment"
    Write-Info "API URL: $($env:EXPO_PUBLIC_API_URL)"
    Write-Success "Environment variables configured"
}

function Install-Dependencies {
    Write-Header "Installing Dependencies"
    
    if (Test-Path "package.json") {
        Write-Info "Installing npm dependencies..."
        npm ci
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Dependencies installed successfully"
        } else {
            Write-Error "Failed to install dependencies"
            exit 1
        }
    } else {
        Write-Warning "package.json not found, skipping dependency installation"
    }
}

function Build-Application {
    Write-Header "Building Healthcare Application"
    
    Write-Info "Running production build..."
    npm run build:web
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Application built successfully"
    } else {
        Write-Error "Build failed"
        exit 1
    }
}

function Build-DockerImages {
    Write-Header "Building Docker Images"
    
    Write-Info "Building healthcare-ui image..."
    docker-compose build healthcare-ui
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Docker images built successfully"
    } else {
        Write-Error "Docker build failed"
        exit 1
    }
}

function Start-Services {
    Write-Header "Starting Healthcare Services"
    
    Write-Info "Starting all services with Docker Compose..."
    docker-compose up -d
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "All services started successfully"
        
        # Wait for services to be ready
        Write-Info "Waiting for services to be ready..."
        Start-Sleep -Seconds 10
        
        # Check health status
        Check-Health
        
        Write-Info "Healthcare UI is available at: http://localhost:3000"
        Write-Info "API Mock is available at: http://localhost:8080"
        Write-Info "Monitoring is available at: http://localhost:9090"
        
    } else {
        Write-Error "Failed to start services"
        exit 1
    }
}

function Stop-Services {
    Write-Header "Stopping Healthcare Services"
    
    Write-Info "Stopping all services..."
    docker-compose down
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "All services stopped successfully"
    } else {
        Write-Error "Failed to stop services"
    }
}

function Clean-Environment {
    Write-Header "Cleaning Docker Environment"
    
    Write-Info "Stopping and removing containers..."
    docker-compose down -v --remove-orphans
    
    Write-Info "Removing unused Docker images..."
    docker image prune -f
    
    Write-Info "Removing unused Docker volumes..."
    docker volume prune -f
    
    Write-Success "Environment cleaned successfully"
}

function Show-Logs {
    Write-Header "Healthcare Application Logs"
    
    Write-Info "Showing logs for all services..."
    docker-compose logs -f
}

function Show-Status {
    Write-Header "Healthcare Services Status"
    
    Write-Info "Container Status:"
    docker-compose ps
    
    Write-Info "`nDocker Images:"
    docker images | Where-Object { $_ -match "healthcare" }
    
    Write-Info "`nVolumes:"
    docker volume ls | Where-Object { $_ -match "healthcare" }
    
    Write-Info "`nNetworks:"
    docker network ls | Where-Object { $_ -match "healthcare" }
}

function Check-Health {
    Write-Header "Health Check"
    
    $services = @(
        @{ Name = "Healthcare UI"; Url = "http://localhost:3000/health"; Port = 3000 },
        @{ Name = "API Mock"; Url = "http://localhost:8080/health"; Port = 8080 },
        @{ Name = "Database"; Port = 5432 },
        @{ Name = "Redis"; Port = 6379 },
        @{ Name = "Monitoring"; Port = 9090 }
    )
    
    foreach ($service in $services) {
        Write-Info "Checking $($service.Name)..."
        
        if ($service.Url) {
            try {
                $response = Invoke-WebRequest -Uri $service.Url -TimeoutSec 5 -UseBasicParsing
                if ($response.StatusCode -eq 200) {
                    Write-Success "$($service.Name) is healthy"
                } else {
                    Write-Warning "$($service.Name) returned status: $($response.StatusCode)"
                }
            } catch {
                Write-Warning "$($service.Name) health check failed: $($_.Exception.Message)"
            }
        } else {
            # Check port connectivity
            $connection = Test-NetConnection -ComputerName localhost -Port $service.Port -WarningAction SilentlyContinue
            if ($connection.TcpTestSucceeded) {
                Write-Success "$($service.Name) port $($service.Port) is accessible"
            } else {
                Write-Warning "$($service.Name) port $($service.Port) is not accessible"
            }
        }
    }
}

function Show-Help {
    Write-Host @"
Healthcare UI Local Docker Deployment Script

USAGE:
    .\deploy-local.ps1 [OPTIONS]

OPTIONS:
    -Environment env     Set deployment environment (default: local-docker)
    -Build              Build application and Docker images
    -Clean              Clean Docker environment (remove containers, images, volumes)
    -Logs               Show service logs
    -Stop               Stop all services
    -Status             Show service status
    -Health             Check service health

EXAMPLES:
    # Deploy with build
    .\deploy-local.ps1 -Build
    
    # Check status
    .\deploy-local.ps1 -Status
    
    # Show logs
    .\deploy-local.ps1 -Logs
    
    # Stop services
    .\deploy-local.ps1 -Stop
    
    # Clean environment
    .\deploy-local.ps1 -Clean

SERVICES:
    Healthcare UI:       http://localhost:3000
    API Mock:            http://localhost:8080
    Database:            localhost:5432
    Redis:               localhost:6379
    Monitoring:          http://localhost:9090
    Log Aggregation:     http://localhost:3100

"@
}

# Main execution
function Main {
    try {
        Write-Header "Healthcare UI Local Docker Deployment"
        Write-Info "Environment: $Environment"
        Write-Info "Timestamp: $(Get-Date)"
        
        # Handle specific actions
        if ($Clean) {
            Clean-Environment
            return
        }
        
        if ($Stop) {
            Stop-Services
            return
        }
        
        if ($Logs) {
            Show-Logs
            return
        }
        
        if ($Status) {
            Show-Status
            return
        }
        
        if ($Health) {
            Check-Health
            return
        }
        
        # Default deployment process
        Test-Prerequisites
        Set-Environment
        
        if ($Build) {
            Install-Dependencies
            Build-Application
            Build-DockerImages
        }
        
        Start-Services
        
        Write-Header "Deployment Complete!"
        Write-Success "Healthcare UI is running at: http://localhost:3000"
        Write-Info "Use 'docker-compose logs -f' to view real-time logs"
        Write-Info "Use 'docker-compose down' to stop all services"
        
    } catch {
        Write-Error "Deployment failed: $($_.Exception.Message)"
        Write-Error "Stack trace: $($_.ScriptStackTrace)"
        exit 1
    }
}

# Handle help
if ($args -contains "-help" -or $args -contains "--help" -or $args -contains "-h") {
    Show-Help
    exit 0
}

# Run main function
Main