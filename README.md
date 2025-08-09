# 📋 Survey Application - Complete Setup Guide

A full-stack MERN survey application that's ready to run out of the box. Just provide your MongoDB connection string and you're good to go!

## 🚀 Quick Start (3 Steps)

### Step 1: Prerequisites
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** connection string (local or cloud like MongoDB Atlas)

### Step 2: Run Setup
**Windows:**
```bash
# Download and run setup
setup.bat
```

**Mac/Linux:**
```bash
# Make script executable and run
chmod +x setup.sh
./setup.sh
```

### Step 3: Configure Database
1. Open `survey-app-complete/backend/.env`
2. Replace the MongoDB connection string:
```env
MONGODB_URI=your_mongodb_connection_string_here
```

**Examples:**
- Local: `mongodb://localhost:27017/survey_app`
- Atlas: `mongodb+srv://username:password@cluster.mongodb.net/survey_app`

## 🎯 Start Application

**Option 1: Automated Start (Recommended)**
```bash
# Windows
cd survey-app-complete
start-app.bat

# Mac/Linux
cd survey-app-complete
chmod +x start-app.sh
./start-app.sh
```

**Option 2: Manual Start**
```bash
# Terminal 1 - Backend
cd survey-app-complete/backend
npm run dev

# Terminal 2 - Frontend
cd survey-app-complete/frontend
npm start
```

## 🌐 Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 📱 How to Use

### Admin Flow
1. Go to http://localhost:3000
2. Click "Admin Signup" to create account
3. Login with your credentials
4. Click "Create New Survey"
5. Add questions and set expiration (optional)
6. Save survey

### Respondent Flow
1. Click "Take Surveys" in navigation
2. Select a survey to complete
3. Fill out and submit responses
4. View success confirmation

### Admin Management
1. View all surveys in dashboard
2. Click "View Responses" to see analytics
3. Click "Edit" to modify survey settings
4. Click "Delete" to remove surveys

## 🔧 Configuration Files

### Backend Environment (.env)
```env
# Server
PORT=5000
NODE_ENV=development

# Database - UPDATE THIS
MONGODB_URI=your_mongodb_connection_string

# JWT Security
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=24h
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this_in_production_67890
JWT_REFRESH_EXPIRE=7d

# CORS
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Security
BCRYPT_SALT_ROUNDS=12
```

### Frontend Environment (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

## 🛠 Manual Installation (Alternative)

If automated setup doesn't work:

### Backend Setup
```bash
mkdir survey-app-complete && cd survey-app-complete
mkdir backend && cd backend

# Create package.json
npm init -y

# Install dependencies
npm install express mongoose bcryptjs jsonwebtoken express-validator express-rate-limit helmet morgan cors express-mongo-sanitize dotenv uuid

# Install dev dependencies
npm install --save-dev nodemon

# Copy all backend files from our development
# Update package.json scripts:
# "dev": "nodemon server.js"
# "start": "node server.js"
```

### Frontend Setup
```bash
cd ../
npx create-react-app frontend
cd frontend

# Install additional dependencies
npm install axios react-toastify uuid

# Copy all frontend files from our development
```

## 📁 Project Structure
```
survey-app-complete/
├── backend/
│   ├── .env                    # Environment variables
│   ├── package.json           # Backend dependencies
│   ├── server.js              # Main server file
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   ├── Admin.js           # Admin user model
│   │   ├── Survey.js          # Survey model
│   │   └── Response.js        # Response model
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── surveys.js         # Survey CRUD routes
│   │   └── responses.js       # Response routes
│   ├── middleware/
│   │   ├── auth.js            # JWT middleware
│   │   ├── validation.js      # Input validation
│   │   └── rateLimiter.js     # Rate limiting
│   └── utils/
│       └── logger.js          # Request logging
├── frontend/
│   ├── .env                   # Frontend environment
│   ├── package.json          # Frontend dependencies
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin/         # Admin components
│   │   │   ├── Respondent/    # Respondent components
│   │   │   └── Navigation/    # Navigation component
│   │   ├── context/
│   │   │   └── SurveyContext.js # React Context
│   │   ├── api/               # API service layer
│   │   ├── utils/             # Utility functions
│   │   └── App.js             # Main App component
├── setup.bat                 # Windows setup script
├── setup.sh                  # Mac/Linux setup script
├── start-app.bat             # Windows start script
├── start-app.sh              # Mac/Linux start script
└── README.md                 # This file
```

## 🔒 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- CORS protection
- Security headers with Helmet
- MongoDB injection protection

## 🎨 Features

### Admin Features
- User registration and authentication
- Survey creation with multiple question types
- Survey expiration dates with countdown timers
- Response analytics and pagination
- Survey editing and deletion
- Real-time response tracking

### Respondent Features
- Survey browsing and completion
- Duplicate response prevention
- Progress tracking during survey
- Mobile-responsive design
- Success confirmations

### Technical Features
- Real-time API integration
- Automatic token refresh
- Loading states and error handling
- Toast notifications
- Form validation
- Responsive design

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
```bash
# Check MongoDB connection
# Verify .env file exists and has correct MONGODB_URI
# Check if port 5000 is available
```

**Frontend won't connect:**
```bash
# Verify backend is running on port 5000
# Check browser console for CORS errors
# Verify REACT_APP_API_URL in frontend/.env
```

**Database connection fails:**
```bash
# Verify MongoDB is running (if local)
# Check connection string format
# Ensure database user has proper permissions (if Atlas)
```

### Support

If you encounter issues:
1. Check the console logs in both terminals
2. Verify all environment variables are set correctly
3. Ensure MongoDB is accessible
4. Check that all dependencies installed correctly

## 📊 Testing the Application

### Quick Test Checklist
- [ ] Backend starts without errors
- [ ] Frontend loads at http://localhost:3000
- [ ] Can create admin account
- [ ] Can login as admin
- [ ] Can create survey with questions
- [ ] Can view survey as respondent
- [ ] Can submit survey response
- [ ] Can view responses as admin
- [ ] Duplicate prevention works
- [ ] Survey expiration works

### Sample Test Data
**Admin Account:**
- Username: `testadmin`
- Email: `admin@test.com`
- Password: `TestPass123`

**Sample Survey:**
- Title: `Customer Satisfaction Survey`
- Description: `Help us improve our services`
- Questions:
  1. "How satisfied are you?" (Multiple Choice)
  2. "What can we improve?" (Text Input)

## 🚀 Production Deployment

For production deployment:
1. Update JWT secrets in backend/.env
2. Set NODE_ENV=production
3. Use production MongoDB cluster
4. Configure proper CORS origins
5. Set up SSL/HTTPS
6. Use PM2 or similar for process management
7. Set up proper logging and monitoring

---

**Ready to go!** 🎉 Your survey application should now be fully functional with just your MongoDB connection string.
