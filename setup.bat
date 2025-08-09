@echo off
echo ========================================
echo Survey Application Setup (Windows)
echo ========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is installed ✓

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo npm is installed ✓

REM Create project directories
echo Creating project structure...
if not exist "survey-app-complete" mkdir survey-app-complete
cd survey-app-complete

if not exist "backend" mkdir backend
if not exist "frontend" mkdir frontend

echo Project structure created ✓

REM Setup Backend
echo.
echo ========================================
echo Setting up Backend...
echo ========================================
cd backend

REM Create package.json for backend
echo Creating backend package.json...
(
echo {
echo   "name": "survey-app-backend",
echo   "version": "1.0.0",
echo   "description": "Survey Application Backend",
echo   "main": "server.js",
echo   "scripts": {
echo     "start": "node server.js",
echo     "dev": "nodemon server.js",
echo     "install-deps": "npm install"
echo   },
echo   "dependencies": {
echo     "express": "^4.18.2",
echo     "mongoose": "^7.5.0",
echo     "bcryptjs": "^2.4.3",
echo     "jsonwebtoken": "^9.0.2",
echo     "express-validator": "^7.0.1",
echo     "express-rate-limit": "^6.10.0",
echo     "helmet": "^7.0.0",
echo     "morgan": "^1.10.0",
echo     "cors": "^2.8.5",
echo     "express-mongo-sanitize": "^2.2.0",
echo     "dotenv": "^16.3.1",
echo     "uuid": "^9.0.0"
echo   },
echo   "devDependencies": {
echo     "nodemon": "^3.0.1"
echo   }
echo }
) > package.json

REM Create .env file for backend
echo Creating backend .env file...
(
echo # Server Configuration
echo PORT=5000
echo NODE_ENV=development
echo.
echo # Database Configuration - REPLACE WITH YOUR MONGODB CONNECTION STRING
echo MONGODB_URI=mongodb://localhost:27017/survey_app
echo.
echo # JWT Configuration
echo JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
echo JWT_EXPIRE=24h
echo JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this_in_production_67890
echo JWT_REFRESH_EXPIRE=7d
echo.
echo # CORS Configuration
echo FRONTEND_URL=http://localhost:3000
echo.
echo # Rate Limiting
echo RATE_LIMIT_WINDOW_MS=900000
echo RATE_LIMIT_MAX_REQUESTS=100
echo.
echo # Security
echo BCRYPT_SALT_ROUNDS=12
) > .env

echo Installing backend dependencies...
call npm install

echo Backend setup complete ✓

REM Setup Frontend
echo.
echo ========================================
echo Setting up Frontend...
echo ========================================
cd ..\frontend

REM Create React app
echo Creating React application...
call npx create-react-app . --template typescript

REM Install additional frontend dependencies
echo Installing additional frontend dependencies...
call npm install axios react-toastify uuid @types/uuid

REM Create .env file for frontend
echo Creating frontend .env file...
(
echo REACT_APP_API_URL=http://localhost:5000/api
echo GENERATE_SOURCEMAP=false
) > .env

echo Frontend setup complete ✓

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo IMPORTANT: Please update the MongoDB connection string in:
echo backend\.env
echo.
echo To start the application:
echo 1. Open two terminal windows
echo 2. In first terminal: cd backend && npm run dev
echo 3. In second terminal: cd frontend && npm start
echo.
echo The application will be available at:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:5000
echo.
pause
