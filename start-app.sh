#!/bin/bash

echo "========================================"
echo "Starting Survey Application"
echo "========================================"

# Check if we're in the right directory
if [ ! -d "backend" ]; then
    echo "ERROR: backend directory not found!"
    echo "Please run this script from the survey-app-complete directory"
    exit 1
fi

if [ ! -d "frontend" ]; then
    echo "ERROR: frontend directory not found!"
    echo "Please run this script from the survey-app-complete directory"
    exit 1
fi

echo "Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!

echo "Backend started with PID: $BACKEND_PID"
echo "Waiting 5 seconds for backend to start..."
sleep 5

echo "Starting Frontend Application..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo "Frontend started with PID: $FRONTEND_PID"

echo ""
echo "========================================"
echo "Application Started!"
echo "========================================"
echo ""
echo "Backend API: http://localhost:5000"
echo "Frontend App: http://localhost:3000"
echo ""
echo "To stop the application, press Ctrl+C"
echo ""

# Function to cleanup processes on exit
cleanup() {
    echo ""
    echo "Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "Servers stopped."
    exit 0
}

# Trap Ctrl+C and call cleanup
trap cleanup INT

# Wait for processes
wait
