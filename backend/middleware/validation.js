const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: formattedErrors
    });
  }
  
  next();
};

// Admin registration validation
const validateAdminRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),

  body('confirmPassword')
    .custom((value, { req }) => {
      console.log('Backend validation - Password:', req.body.password);
      console.log('Backend validation - Confirm Password:', value);
      console.log('Backend validation - Match:', value === req.body.password);

      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Admin login validation
const validateAdminLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username or email is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Survey creation validation
const validateSurveyCreation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Survey title is required and must not exceed 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Survey description must not exceed 1000 characters'),
  
  body('questions')
    .isArray({ min: 1 })
    .withMessage('Survey must have at least one question'),
  
  body('questions.*.text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Question text is required and must not exceed 1000 characters'),
  
  body('questions.*.type')
    .isIn(['text', 'radio'])
    .withMessage('Question type must be either text or radio'),
  
  body('questions.*.options')
    .if(body('questions.*.type').equals('radio'))
    .isArray({ min: 2 })
    .withMessage('Radio questions must have at least 2 options'),
  
  body('questions.*.options.*')
    .if(body('questions.*.type').equals('radio'))
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Option text is required and must not exceed 200 characters'),
  
  body('expiresAt')
    .optional()
    .isISO8601()
    .toDate()
    .custom((value) => {
      if (value && value <= new Date()) {
        throw new Error('Expiration date must be in the future');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Survey response validation
const validateSurveyResponse = [
  body('userIdentifier')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('User identifier is required and must not exceed 100 characters'),
  
  body('responses')
    .isObject()
    .withMessage('Responses must be an object')
    .custom((value) => {
      if (Object.keys(value).length === 0) {
        throw new Error('At least one response is required');
      }
      return true;
    }),
  
  body('submissionTime')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Submission time must be a positive integer'),
  
  handleValidationErrors
];

// MongoDB ObjectId validation
const validateObjectId = (field) => [
  param(field)
    .isMongoId()
    .withMessage(`Invalid ${field} format`),
  
  handleValidationErrors
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'title', 'responseCount'])
    .withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc', '1', '-1'])
    .withMessage('Sort order must be asc, desc, 1, or -1'),
  
  handleValidationErrors
];

// Survey update validation
const validateSurveyUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Survey title must not exceed 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Survey description must not exceed 1000 characters'),
  
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('Status must be active or inactive'),
  
  body('expiresAt')
    .optional()
    .isISO8601()
    .toDate()
    .custom((value) => {
      if (value && value <= new Date()) {
        throw new Error('Expiration date must be in the future');
      }
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateAdminRegistration,
  validateAdminLogin,
  validateSurveyCreation,
  validateSurveyResponse,
  validateObjectId,
  validatePagination,
  validateSurveyUpdate
};
