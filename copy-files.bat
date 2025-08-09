@echo off
echo ========================================
echo Copying Survey Application Files
echo ========================================

REM Create the complete project structure
if not exist "survey-app-complete" mkdir survey-app-complete
cd survey-app-complete

REM Create backend structure
if not exist "backend" mkdir backend
if not exist "backend\config" mkdir backend\config
if not exist "backend\models" mkdir backend\models
if not exist "backend\routes" mkdir backend\routes
if not exist "backend\middleware" mkdir backend\middleware
if not exist "backend\utils" mkdir backend\utils

REM Create frontend structure
if not exist "frontend" mkdir frontend
if not exist "frontend\src" mkdir frontend\src
if not exist "frontend\src\components" mkdir frontend\src\components
if not exist "frontend\src\components\Admin" mkdir frontend\src\components\Admin
if not exist "frontend\src\components\Respondent" mkdir frontend\src\components\Respondent
if not exist "frontend\src\components\Navigation" mkdir frontend\src\components\Navigation
if not exist "frontend\src\context" mkdir frontend\src\context
if not exist "frontend\src\api" mkdir frontend\src\api
if not exist "frontend\src\utils" mkdir frontend\src\utils
if not exist "frontend\public" mkdir frontend\public

echo Copying backend files...

REM Copy backend files
copy "..\backend\package.json" "backend\" >nul 2>&1
copy "..\backend\.env" "backend\" >nul 2>&1
copy "..\backend\server.js" "backend\" >nul 2>&1
copy "..\backend\config\database.js" "backend\config\" >nul 2>&1
copy "..\backend\models\*.js" "backend\models\" >nul 2>&1
copy "..\backend\routes\*.js" "backend\routes\" >nul 2>&1
copy "..\backend\middleware\*.js" "backend\middleware\" >nul 2>&1
copy "..\backend\utils\*.js" "backend\utils\" >nul 2>&1

echo Copying frontend files...

REM Copy frontend files
copy "..\survey-app\package.json" "frontend\" >nul 2>&1
copy "..\survey-app\public\*" "frontend\public\" >nul 2>&1
copy "..\survey-app\src\App.js" "frontend\src\" >nul 2>&1
copy "..\survey-app\src\App.css" "frontend\src\" >nul 2>&1
copy "..\survey-app\src\index.js" "frontend\src\" >nul 2>&1
copy "..\survey-app\src\index.css" "frontend\src\" >nul 2>&1
copy "..\survey-app\src\components\Admin\*" "frontend\src\components\Admin\" >nul 2>&1
copy "..\survey-app\src\components\Respondent\*" "frontend\src\components\Respondent\" >nul 2>&1
copy "..\survey-app\src\components\Navigation\*" "frontend\src\components\Navigation\" >nul 2>&1
copy "..\survey-app\src\context\*" "frontend\src\context\" >nul 2>&1
copy "..\survey-app\src\api\*" "frontend\src\api\" >nul 2>&1
copy "..\survey-app\src\utils\*" "frontend\src\utils\" >nul 2>&1

REM Create frontend .env
echo REACT_APP_API_URL=http://localhost:5000/api > frontend\.env
echo GENERATE_SOURCEMAP=false >> frontend\.env

echo.
echo ========================================
echo Files copied successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Update MongoDB connection in backend\.env
echo 2. Run: cd backend && npm install
echo 3. Run: cd frontend && npm install
echo 4. Start the application with start-app.bat
echo.
pause
