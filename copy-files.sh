#!/bin/bash

echo "========================================"
echo "Copying Survey Application Files"
echo "========================================"

# Create the complete project structure
mkdir -p survey-app-complete
cd survey-app-complete

# Create backend structure
mkdir -p backend/{config,models,routes,middleware,utils}

# Create frontend structure
mkdir -p frontend/src/{components/{Admin,Respondent,Navigation},context,api,utils}
mkdir -p frontend/public

echo "Copying backend files..."

# Copy backend files
cp ../backend/package.json backend/ 2>/dev/null || true
cp ../backend/.env backend/ 2>/dev/null || true
cp ../backend/server.js backend/ 2>/dev/null || true
cp ../backend/config/database.js backend/config/ 2>/dev/null || true
cp ../backend/models/*.js backend/models/ 2>/dev/null || true
cp ../backend/routes/*.js backend/routes/ 2>/dev/null || true
cp ../backend/middleware/*.js backend/middleware/ 2>/dev/null || true
cp ../backend/utils/*.js backend/utils/ 2>/dev/null || true

echo "Copying frontend files..."

# Copy frontend files
cp ../survey-app/package.json frontend/ 2>/dev/null || true
cp ../survey-app/public/* frontend/public/ 2>/dev/null || true
cp ../survey-app/src/App.js frontend/src/ 2>/dev/null || true
cp ../survey-app/src/App.css frontend/src/ 2>/dev/null || true
cp ../survey-app/src/index.js frontend/src/ 2>/dev/null || true
cp ../survey-app/src/index.css frontend/src/ 2>/dev/null || true
cp ../survey-app/src/components/Admin/* frontend/src/components/Admin/ 2>/dev/null || true
cp ../survey-app/src/components/Respondent/* frontend/src/components/Respondent/ 2>/dev/null || true
cp ../survey-app/src/components/Navigation/* frontend/src/components/Navigation/ 2>/dev/null || true
cp ../survey-app/src/context/* frontend/src/context/ 2>/dev/null || true
cp ../survey-app/src/api/* frontend/src/api/ 2>/dev/null || true
cp ../survey-app/src/utils/* frontend/src/utils/ 2>/dev/null || true

# Create frontend .env
cat > frontend/.env << 'EOF'
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
EOF

echo ""
echo "========================================"
echo "Files copied successfully!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Update MongoDB connection in backend/.env"
echo "2. Run: cd backend && npm install"
echo "3. Run: cd frontend && npm install"
echo "4. Start the application with ./start-app.sh"
echo ""
