const express = require('express');
const Survey = require('../models/Survey');
const Response = require('../models/Response');
const { authenticateToken, optionalAuth, checkResourceOwnership } = require('../middleware/auth');
const {
  validateSurveyCreation,
  validateSurveyUpdate,
  validateSurveyResponse,
  validateObjectId,
  validatePagination
} = require('../middleware/validation');
const { surveyLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Middleware to fetch survey and attach to request
const fetchSurvey = async (req, res, next) => {
  try {
    console.log('Fetching survey with ID:', req.params.id);
    // Don't populate creatorId to keep it as ObjectId for ownership comparison
    const survey = await Survey.findById(req.params.id);

    console.log('Survey found:', !!survey);
    if (survey) {
      console.log('Survey creatorId (raw):', survey.creatorId);
      console.log('Survey title:', survey.title);
    }

    if (!survey) {
      return res.status(404).json({
        success: false,
        error: 'Survey not found'
      });
    }

    req.resource = survey;
    next();
  } catch (error) {
    console.error('Fetch survey error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch survey'
    });
  }
};

// @route   GET /api/surveys
// @desc    Get all surveys (public: active only, admin: all own surveys)
// @access  Public/Private
router.get('/', optionalAuth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' || req.query.sortOrder === '1' ? 1 : -1;
    const skip = (page - 1) * limit;

    let query = {};
    let populateFields = 'username';

    if (req.admin) {
      // Admin can see all their surveys
      query.creatorId = req.admin._id;
    } else {
      // Public can only see active, non-expired surveys
      query.status = 'active';
      query.$or = [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ];
    }

    const surveys = await Survey.find(query)
      .populate('creatorId', populateFields)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

    const total = await Survey.countDocuments(query);

    console.log('Returning surveys with response counts:');
    surveys.forEach(survey => {
      console.log(`Survey: ${survey.title}, Response Count: ${survey.responseCount}`);
    });

    res.json({
      success: true,
      data: {
        surveys,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalSurveys: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch surveys'
    });
  }
});

// @route   GET /api/surveys/:id
// @desc    Get single survey
// @access  Public
router.get('/:id', validateObjectId('id'), fetchSurvey, async (req, res) => {
  try {
    const survey = req.resource;

    // Check if survey is accessible to public
    if (!req.admin && (survey.status !== 'active' || (survey.expiresAt && survey.expiresAt < new Date()))) {
      return res.status(404).json({
        success: false,
        error: 'Survey not found or no longer available'
      });
    }

    res.json({
      success: true,
      data: { survey }
    });

  } catch (error) {
    console.error('Get survey error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch survey'
    });
  }
});

// @route   POST /api/surveys
// @desc    Create new survey
// @access  Private (Admin only)
router.post('/', authenticateToken, validateSurveyCreation, async (req, res) => {
  try {
    const { title, description, questions, expiresAt, settings } = req.body;

    const survey = new Survey({
      title,
      description,
      questions,
      creatorId: req.admin._id,
      expiresAt,
      settings
    });

    await survey.save();
    await survey.populate('creatorId', 'username');

    res.status(201).json({
      success: true,
      message: 'Survey created successfully',
      data: { survey }
    });

  } catch (error) {
    console.error('Create survey error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create survey'
    });
  }
});

// @route   PUT /api/surveys/:id
// @desc    Update survey
// @access  Private (Admin only, own surveys)
router.put('/:id', 
  authenticateToken, 
  validateObjectId('id'), 
  fetchSurvey, 
  checkResourceOwnership(), 
  validateSurveyUpdate, 
  async (req, res) => {
    try {
      const survey = req.resource;
      const updates = req.body;

      // Prevent updating if survey has responses (optional business rule)
      if (survey.responseCount > 0 && updates.questions) {
        return res.status(400).json({
          success: false,
          error: 'Cannot modify questions after responses have been submitted'
        });
      }

      Object.keys(updates).forEach(key => {
        if (updates[key] !== undefined) {
          survey[key] = updates[key];
        }
      });

      await survey.save();
      await survey.populate('creatorId', 'username');

      res.json({
        success: true,
        message: 'Survey updated successfully',
        data: { survey }
      });

    } catch (error) {
      console.error('Update survey error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update survey'
      });
    }
  }
);

// @route   DELETE /api/surveys/:id
// @desc    Delete survey and all its responses
// @access  Private (Admin only, own surveys)
router.delete('/:id', 
  authenticateToken, 
  validateObjectId('id'), 
  fetchSurvey, 
  checkResourceOwnership(), 
  async (req, res) => {
    try {
      const survey = req.resource;

      // Delete all responses for this survey
      await Response.deleteMany({ surveyId: survey._id });

      // Delete the survey
      await Survey.findByIdAndDelete(survey._id);

      res.json({
        success: true,
        message: 'Survey and all responses deleted successfully'
      });

    } catch (error) {
      console.error('Delete survey error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete survey'
      });
    }
  }
);

// @route   GET /api/surveys/:id/stats
// @desc    Get survey statistics
// @access  Private (Admin only, own surveys)
router.get('/:id/stats',
  authenticateToken,
  validateObjectId('id'),
  fetchSurvey,
  checkResourceOwnership(),
  async (req, res) => {
    try {
      const survey = req.resource;

      const stats = await Response.getResponseStats(survey._id);
      const analytics = await Response.getResponseAnalytics(survey._id);

      res.json({
        success: true,
        data: {
          survey: {
            id: survey._id,
            title: survey.title,
            status: survey.status,
            createdAt: survey.createdAt,
            expiresAt: survey.expiresAt
          },
          stats,
          analytics
        }
      });

    } catch (error) {
      console.error('Get survey stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch survey statistics'
      });
    }
  }
);

// @route   POST /api/surveys/:id/duplicate
// @desc    Duplicate a survey
// @access  Private (Admin only, own surveys)
router.post('/:id/duplicate',
  authenticateToken,
  validateObjectId('id'),
  fetchSurvey,
  checkResourceOwnership(),
  async (req, res) => {
    try {
      const originalSurvey = req.resource;

      const duplicatedSurvey = new Survey({
        title: `${originalSurvey.title} (Copy)`,
        description: originalSurvey.description,
        questions: originalSurvey.questions,
        creatorId: req.admin._id,
        settings: originalSurvey.settings
      });

      await duplicatedSurvey.save();
      await duplicatedSurvey.populate('creatorId', 'username');

      res.status(201).json({
        success: true,
        message: 'Survey duplicated successfully',
        data: { survey: duplicatedSurvey }
      });

    } catch (error) {
      console.error('Duplicate survey error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to duplicate survey'
      });
    }
  }
);

// Helper function to get client IP
const getClientIP = (req) => {
  return req.ip ||
         req.connection.remoteAddress ||
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
         '127.0.0.1';
};

// @route   POST /api/surveys/:id/respond
// @desc    Submit response to a survey
// @access  Public
router.post('/:id/respond',
  validateObjectId('id'),
  validateSurveyResponse,
  async (req, res) => {
    try {
      console.log('Survey response submission:', req.params.id, req.body);
      const { userIdentifier, responses, submissionTime, metadata } = req.body;
      const surveyId = req.params.id;

      // Find and validate survey
      const survey = await Survey.findById(surveyId);

      if (!survey) {
        return res.status(404).json({
          success: false,
          error: 'Survey not found'
        });
      }

      // Check if survey can accept responses
      if (!survey.canAcceptResponses()) {
        return res.status(400).json({
          success: false,
          error: 'Survey is not accepting responses'
        });
      }

      // Check for duplicate response
      const existingResponse = await Response.hasUserResponded(surveyId, userIdentifier);

      if (existingResponse && !survey.settings?.allowMultipleResponses) {
        return res.status(409).json({
          success: false,
          error: 'You have already responded to this survey'
        });
      }

      // Validate responses against survey questions
      const questionIds = survey.questions.map(q => q.id.toString());
      const responseKeys = Object.keys(responses);

      // Check if all required questions are answered
      const missingResponses = questionIds.filter(qId => !responseKeys.includes(qId));
      if (missingResponses.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Missing responses for required questions',
          details: { missingQuestions: missingResponses }
        });
      }

      // Validate radio button responses
      for (const question of survey.questions) {
        if (question.type === 'radio') {
          const response = responses[question.id.toString()];
          if (response && !question.options.includes(response)) {
            return res.status(400).json({
              success: false,
              error: `Invalid option selected for question: ${question.text}`
            });
          }
        }
      }

      // Create response
      const newResponse = new Response({
        surveyId,
        userIdentifier,
        responses: new Map(Object.entries(responses)),
        ipAddress: getClientIP(req),
        userAgent: req.get('User-Agent') || '',
        submissionTime: submissionTime || 0,
        metadata: metadata || {}
      });

      await newResponse.save();

      // Increment survey response count
      await survey.incrementResponseCount();

      res.status(201).json({
        success: true,
        message: 'Response submitted successfully',
        data: {
          responseId: newResponse._id,
          submittedAt: newResponse.createdAt
        }
      });

    } catch (error) {
      console.error('Submit response error:', error);

      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          error: 'You have already responded to this survey'
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to submit response'
      });
    }
  }
);

// @route   GET /api/surveys/:id/responses
// @desc    Get all responses for a survey (admin only)
// @access  Private
router.get('/:id/responses',
  authenticateToken,
  validateObjectId('id'),
  validatePagination,
  fetchSurvey,
  checkResourceOwnership(),
  async (req, res) => {
    try {
      const surveyId = req.params.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const sortBy = req.query.sortBy || 'createdAt';
      const sortOrder = req.query.sortOrder === 'asc' || req.query.sortOrder === '1' ? 1 : -1;

      console.log('Getting responses for survey:', surveyId);

      // Get responses with pagination
      const responses = await Response.getResponsesBySurvey(
        surveyId,
        page,
        limit,
        sortBy,
        sortOrder
      );

      const total = await Response.countDocuments({ surveyId });

      console.log('Found responses:', responses.length, 'Total:', total);

      res.json({
        success: true,
        data: {
          responses,
          survey: {
            id: req.resource._id,
            title: req.resource.title,
            questions: req.resource.questions
          },
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalResponses: total,
            hasNext: page < Math.ceil(total / limit),
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Get responses error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch responses'
      });
    }
  }
);

// @route   GET /api/surveys/:id/check-response/:userIdentifier
// @desc    Check if user has already responded to survey
// @access  Public
router.get('/:id/check-response/:userIdentifier',
  validateObjectId('id'),
  async (req, res) => {
    try {
      const { id: surveyId, userIdentifier } = req.params;

      const hasResponded = await Response.hasUserResponded(surveyId, userIdentifier);

      res.json({
        success: true,
        data: {
          hasResponded,
          userIdentifier,
          surveyId
        }
      });

    } catch (error) {
      console.error('Check response error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check response status'
      });
    }
  }
);

// @route   GET /api/surveys/debug/response-counts
// @desc    Debug route to check response counts
// @access  Private
router.get('/debug/response-counts', authenticateToken, async (req, res) => {
  try {
    const surveys = await Survey.find({ creatorId: req.admin._id });
    const debug = [];

    for (const survey of surveys) {
      const actualResponseCount = await Response.countDocuments({ surveyId: survey._id });
      debug.push({
        surveyId: survey._id,
        title: survey.title,
        storedResponseCount: survey.responseCount,
        actualResponseCount,
        match: survey.responseCount === actualResponseCount
      });
    }

    res.json({
      success: true,
      data: { debug }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
