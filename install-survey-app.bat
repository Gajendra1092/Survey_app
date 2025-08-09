@echo off
echo ========================================
echo Survey Application - One-Click Installer
echo ========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo After installation, run this script again.
    pause
    exit /b 1
)

echo Node.js is installed ✓

REM Create project directory
echo Creating project directory...
if not exist "survey-app-complete" mkdir survey-app-complete
cd survey-app-complete

REM Setup Backend
echo.
echo ========================================
echo Setting up Backend...
echo ========================================

if not exist "backend" mkdir backend
cd backend

REM Create package.json
echo Creating package.json...
(
echo {
echo   "name": "survey-app-backend",
echo   "version": "1.0.0",
echo   "description": "Survey Application Backend",
echo   "main": "server.js",
echo   "scripts": {
echo     "start": "node server.js",
echo     "dev": "nodemon server.js"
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

REM Create .env file
echo Creating .env file...
(
echo # Server Configuration
echo PORT=5000
echo NODE_ENV=development
echo.
echo # Database Configuration - REPLACE WITH YOUR MONGODB CONNECTION STRING
echo MONGODB_URI=mongodb://localhost:27017/survey_app
echo.
echo # JWT Configuration
echo JWT_SECRET=survey_app_jwt_secret_key_12345_change_in_production
echo JWT_EXPIRE=24h
echo JWT_REFRESH_SECRET=survey_app_refresh_secret_67890_change_in_production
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
cd ..\

REM Create React app
echo Creating React application...
call npx create-react-app frontend

cd frontend

REM Install additional dependencies
echo Installing additional frontend dependencies...
call npm install axios react-toastify uuid

REM Create .env file
echo Creating frontend .env...
(
echo REACT_APP_API_URL=http://localhost:5000/api
echo GENERATE_SOURCEMAP=false
) > .env

echo Frontend setup complete ✓

REM Create start scripts
echo.
echo Creating start scripts...
cd ..

REM Create Windows start script
(
echo @echo off
echo echo Starting Survey Application...
echo start "Backend" cmd /k "cd backend && npm run dev"
echo timeout /t 3 /nobreak ^>nul
echo start "Frontend" cmd /k "cd frontend && npm start"
echo echo.
echo echo Application starting...
echo echo Backend: http://localhost:5000
echo echo Frontend: http://localhost:3000
) > start-app.bat

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo IMPORTANT NEXT STEPS:
echo.
echo 1. UPDATE MONGODB CONNECTION:
echo    Edit: survey-app-complete\backend\.env
echo    Change MONGODB_URI to your MongoDB connection string
echo.
echo 2. COPY YOUR APPLICATION FILES:
echo    Copy all your developed backend and frontend files
echo    to the respective directories
echo.
echo 3. START THE APPLICATION:
echo    Run: start-app.bat
echo.
echo Your application will be available at:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:5000
echo.
pause
