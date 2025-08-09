const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Generate JWT tokens
const generateTokens = (adminId) => {
  const accessToken = jwt.sign(
    { adminId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );

  const refreshToken = jwt.sign(
    { adminId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
  );

  return { accessToken, refreshToken };
};

// Verify JWT token middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find the admin
    const admin = await Admin.findById(decoded.adminId);
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token or admin not found'
      });
    }

    // Attach admin to request object
    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    } else {
      console.error('Auth middleware error:', error);
      return res.status(500).json({
        success: false,
        error: 'Authentication failed'
      });
    }
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const admin = await Admin.findById(decoded.adminId);
      
      if (admin && admin.isActive) {
        req.admin = admin;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Refresh token middleware
const refreshTokenMiddleware = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Find admin and check if refresh token matches
    const admin = await Admin.findById(decoded.adminId).select('+refreshToken');
    
    if (!admin || !admin.isActive || admin.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Invalid refresh token'
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Refresh token expired'
      });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid refresh token'
      });
    } else {
      console.error('Refresh token middleware error:', error);
      return res.status(500).json({
        success: false,
        error: 'Token refresh failed'
      });
    }
  }
};

// Check if admin owns the resource
const checkResourceOwnership = (resourceField = 'creatorId') => {
  return (req, res, next) => {
    const resource = req.resource; // Should be set by previous middleware

    console.log('Checking resource ownership:');
    console.log('Resource exists:', !!resource);
    console.log('Admin ID:', req.admin?._id);
    console.log('Resource creatorId:', resource?.[resourceField]);

    if (!resource) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }

    if (!req.admin) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Check if admin owns the resource
    // Handle both populated and non-populated creatorId
    let resourceOwnerId;
    if (resource[resourceField] && typeof resource[resourceField] === 'object' && resource[resourceField]._id) {
      // If populated (has _id and username)
      resourceOwnerId = resource[resourceField]._id.toString();
    } else {
      // If not populated (just ObjectId)
      resourceOwnerId = resource[resourceField].toString();
    }

    const adminId = req.admin._id.toString();

    console.log('Comparing IDs:');
    console.log('Resource Owner ID:', resourceOwnerId);
    console.log('Admin ID:', adminId);
    console.log('Match:', resourceOwnerId === adminId);

    if (resourceOwnerId !== adminId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only access your own resources'
      });
    }

    next();
  };
};

module.exports = {
  generateTokens,
  authenticateToken,
  optionalAuth,
  refreshTokenMiddleware,
  checkResourceOwnership
};
