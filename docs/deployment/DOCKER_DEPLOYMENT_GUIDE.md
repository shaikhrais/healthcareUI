# 🐳 Healthcare System - Docker Deployment Guide

## 📦 Container Architecture

**Two separate Docker containers:**
1. **RestAPI** - Healthcare backend API (Express.js + MongoDB)
2. **ExpoJane UI** - React Native Web frontend (Expo)

## 📂 Docker Files Structure

```
clonejane/
├── 🐳 Deployment Configuration
│   ├── docker-compose.separate.yml     # Multi-container orchestration
│   ├── deploy-separate.ps1             # Windows deployment script
│   └── deploy-separate.sh              # Linux deployment script
│
├── 🔧 RestAPI Container
│   └── RestAPI/
│       ├── Dockerfile                  # RestAPI container definition
│       └── .dockerignore              # Build optimization
│
└── 📱 ExpoJane UI Container
    └── expo-jane/
        ├── Dockerfile.dev              # UI container definition
        └── .dockerignore              # Build optimization
```

## 🚀 Quick Deployment

### Windows (PowerShell)
```powershell
.\deploy-separate.ps1
```

### Linux/Mac (Bash)
```bash
chmod +x deploy-separate.sh
./deploy-separate.sh
```

### Manual Deployment
```bash
# Build containers
docker build -t healthcare-restapi:latest ./RestAPI
docker build -f ./expo-jane/Dockerfile.dev -t healthcare-ui:latest ./expo-jane

# Deploy services
docker-compose -f docker-compose.separate.yml up -d
```

## 🌐 Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| **REST API** | http://localhost:3001 | Healthcare backend API |
| **API Health** | http://localhost:3001/health | API status endpoint |
| **ExpoJane UI** | http://localhost:19006 | React Native web interface |
| **MongoDB** | mongodb://localhost:27017 | Database connection |
| **Mongo Admin** | http://localhost:8082 | Database admin panel |

## 🔧 Container Details

### RestAPI Container
- **Base Image**: node:18-alpine
- **Port**: 3001
- **Features**: Health checks, non-root user, proper signal handling
- **Environment**: Production-ready with security hardening

### ExpoJane UI Container  
- **Base Image**: node:18-alpine
- **Ports**: 19006 (web), 8081 (metro), 19001 (devtools)
- **Features**: Development server with hot reload
- **Environment**: Development-optimized for React Native web

## 📋 Management Commands

```bash
# Check container status
docker-compose -f docker-compose.separate.yml ps

# View logs
docker-compose -f docker-compose.separate.yml logs -f

# Stop services
docker-compose -f docker-compose.separate.yml down

# Rebuild and restart
docker-compose -f docker-compose.separate.yml up -d --build

# Remove all containers and volumes
docker-compose -f docker-compose.separate.yml down -v
```

## 🔍 Health Monitoring

Both containers include health checks:
- **RestAPI**: Checks `/health` endpoint every 30s
- **ExpoJane UI**: Checks web server availability every 30s
- **MongoDB**: Built-in MongoDB health monitoring

## 🛠️ Development

### Local Development (without Docker)
```bash
# Start RestAPI
cd RestAPI && npm start

# Start ExpoJane UI  
cd expo-jane && npx expo start --web
```

### Production Build
```bash
# Build production images
docker build -t healthcare-restapi:prod ./RestAPI
docker build -f ./expo-jane/deployment/Dockerfile -t healthcare-ui:prod ./expo-jane
```

---
**🎯 Result**: Clean, separate container architecture ready for development and production deployment!