// Simple API test script
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testAPI() {
  console.log('🔍 Testing Survey Application API...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await axios.get('http://localhost:5000/health');
    console.log('✅ Health Check:', healthResponse.data);
    console.log('');

    // Test 2: Admin Registration
    console.log('2. Testing Admin Registration...');
    const registrationData = {
      username: 'testadmin' + Date.now(),
      email: `test${Date.now()}@example.com`,
      password: 'TestPass123',
      confirmPassword: 'TestPass123'
    };

    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, registrationData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Registration Success:', registerResponse.data);
    console.log('');

    // Test 3: Admin Login
    console.log('3. Testing Admin Login...');
    const loginData = {
      username: registrationData.username,
      password: registrationData.password
    };

    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Login Success:', loginResponse.data);
    console.log('');

    console.log('🎉 All API tests passed! Backend is working correctly.');

  } catch (error) {
    console.error('❌ API Test Failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No response received:', error.message);
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Run the test
testAPI();
