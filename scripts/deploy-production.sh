#!/bin/bash

# ExpoJane Production Deployment Script
# This script builds and deploys the ExpoJane application

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 ExpoJane Production Deployment${NC}"
echo "=================================="

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from template...${NC}"
    cp .env.production.template .env
    echo -e "${RED}❌ Please update .env with your production values and run again${NC}"
    exit 1
fi

# Check if required environment variables are set
echo -e "${BLUE}🔍 Checking environment configuration...${NC}"

required_vars=(
    "JWT_SECRET"
    "MONGODB_URI"
    "NODE_ENV"
)

missing_vars=()
for var in "${required_vars[@]}"; do
    if ! grep -q "^${var}=" .env || grep -q "^${var}=your_" .env; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -ne 0 ]; then
    echo -e "${RED}❌ Missing or template values found for: ${missing_vars[*]}${NC}"
    echo -e "${YELLOW}Please update these in your .env file${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Environment configuration looks good${NC}"

# Build Docker images
echo -e "${BLUE}🔨 Building Docker images...${NC}"
docker-compose build --no-cache

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Docker build failed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker images built successfully${NC}"

# Run health checks on built images
echo -e "${BLUE}🏥 Running pre-deployment health checks...${NC}"

# Check if MongoDB is accessible
if command -v mongosh &> /dev/null; then
    echo "📊 Testing MongoDB connection..."
    # Add MongoDB connection test here
fi

# Start services
echo -e "${BLUE}🚀 Starting services...${NC}"
docker-compose down --remove-orphans
docker-compose up -d

# Wait for services to be ready
echo -e "${BLUE}⏳ Waiting for services to start...${NC}"
sleep 30

# Health checks
echo -e "${BLUE}🏥 Running health checks...${NC}"

# Check backend health
backend_health=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health || echo "000")
if [ "$backend_health" = "200" ]; then
    echo -e "${GREEN}✅ Backend health check passed${NC}"
else
    echo -e "${RED}❌ Backend health check failed (HTTP $backend_health)${NC}"
    echo "Backend logs:"
    docker-compose logs backend --tail=20
    exit 1
fi

# Check frontend health
frontend_health=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/health || echo "000")
if [ "$frontend_health" = "200" ]; then
    echo -e "${GREEN}✅ Frontend health check passed${NC}"
else
    echo -e "${RED}❌ Frontend health check failed (HTTP $frontend_health)${NC}"
    echo "Frontend logs:"
    docker-compose logs frontend --tail=20
    exit 1
fi

# Database connectivity check
echo -e "${BLUE}🗄️  Testing database connectivity...${NC}"
db_test=$(docker-compose exec -T backend node -e "
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => { console.log('DB_OK'); process.exit(0); })
  .catch(err => { console.error('DB_ERROR:', err.message); process.exit(1); });
" 2>&1)

if echo "$db_test" | grep -q "DB_OK"; then
    echo -e "${GREEN}✅ Database connectivity check passed${NC}"
else
    echo -e "${RED}❌ Database connectivity check failed${NC}"
    echo "$db_test"
    exit 1
fi

# Final deployment summary
echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo "=================================="
echo -e "🌐 Frontend: ${BLUE}http://localhost:8080${NC}"
echo -e "🔌 Backend API: ${BLUE}http://localhost:3001${NC}"
echo -e "📊 Backend Health: ${BLUE}http://localhost:3001/health${NC}"
echo -e "🗄️  Database Status: ${BLUE}http://localhost:3001/health/db${NC}"
echo ""
echo -e "${YELLOW}📝 Next Steps:${NC}"
echo "1. Update DNS records to point to your server"
echo "2. Configure SSL certificates"
echo "3. Set up monitoring and alerting"
echo "4. Configure backup strategies"
echo ""
echo -e "${BLUE}📋 Useful Commands:${NC}"
echo "• View logs: docker-compose logs -f"
echo "• Stop services: docker-compose down"
echo "• Restart services: docker-compose restart"
echo "• Update services: docker-compose pull && docker-compose up -d"