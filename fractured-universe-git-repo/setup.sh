#!/bin/bash
# Fractured Universe - Quick Setup Script

echo "🌌 FRACTURED UNIVERSE - Setup Script"
echo "====================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "📦 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ npm found: $(npm --version)${NC}"
echo ""

# Setup backend
echo "🔧 Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${BLUE}⚠️  Please edit backend/.env and set your JWT_SECRET${NC}"
fi

echo "Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend setup complete${NC}"
else
    echo -e "${RED}❌ Backend setup failed${NC}"
    exit 1
fi

cd ..

# Check frontend
echo ""
echo "📁 Checking frontend files..."
if [ -f "frontend/index.html" ]; then
    echo -e "${GREEN}✅ Frontend files found${NC}"
else
    echo -e "${RED}❌ Frontend files missing${NC}"
    exit 1
fi

# Summary
echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo ""
echo "1. Edit backend/.env and set your JWT_SECRET"
echo "   ${BLUE}cd backend && nano .env${NC}"
echo ""
echo "2. Start the backend server:"
echo "   ${BLUE}cd backend && npm start${NC}"
echo ""
echo "3. Open frontend/index.html in your browser"
echo "   ${BLUE}open frontend/index.html${NC}"
echo ""
echo "Or deploy to the cloud:"
echo "   Frontend: ${BLUE}cd frontend && netlify deploy --prod${NC}"
echo "   Backend:  ${BLUE}cd backend && git push heroku main${NC}"
echo ""
echo "📖 See docs/ folder for detailed guides"
echo ""
