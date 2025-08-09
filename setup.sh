#!/bin/bash

echo "========================================"
echo "Survey Application Setup (Mac/Linux)"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js is installed ✓"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not installed!"
    exit 1
fi

echo "npm is installed ✓"

# Create project directories
echo "Creating project structure..."
mkdir -p survey-app-complete
cd survey-app-complete

mkdir -p backend
mkdir -p frontend

echo "Project structure created ✓"

# Setup Backend
echo ""
echo "========================================"
echo "Setting up Backend..."
echo "========================================"
cd backend

# Create package.json for backend
echo "Creating backend package.json..."
cat > package.json << 'EOF'
{
  "name": "survey-app-backend",
  "version": "1.0.0",
  "description": "Survey Application Backend",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "install-deps": "npm install"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.5.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "express-validator": "^7.0.1",
    "express-rate-limit": "^6.10.0",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "cors": "^2.8.5",
    "express-mongo-sanitize": "^2.2.0",
    "dotenv": "^16.3.1",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
EOF

# Create .env file for backend
echo "Creating backend .env file..."
cat > .env << 'EOF'
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration - REPLACE WITH YOUR MONGODB CONNECTION STRING
MONGODB_URI=mongodb://localhost:27017/survey_app

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=24h
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this_in_production_67890
JWT_REFRESH_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Security
BCRYPT_SALT_ROUNDS=12
EOF

echo "Installing backend dependencies..."
npm install

echo "Backend setup complete ✓"

# Setup Frontend
echo ""
echo "========================================"
echo "Setting up Frontend..."
echo "========================================"
cd ../frontend

# Create React app
echo "Creating React application..."
npx create-react-app . --template typescript

# Install additional frontend dependencies
echo "Installing additional frontend dependencies..."
npm install axios react-toastify uuid @types/uuid

# Create .env file for frontend
echo "Creating frontend .env file..."
cat > .env << 'EOF'
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
EOF

echo "Frontend setup complete ✓"

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "IMPORTANT: Please update the MongoDB connection string in:"
echo "backend/.env"
echo ""
echo "To start the application:"
echo "1. Open two terminal windows"
echo "2. In first terminal: cd backend && npm run dev"
echo "3. In second terminal: cd frontend && npm start"
echo ""
echo "The application will be available at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:5000"
echo ""
