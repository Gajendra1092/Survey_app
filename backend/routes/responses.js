const express = require('express');
const Survey = require('../models/Survey');
const Response = require('../models/Response');
const { authenticateToken, checkResourceOwnership } = require('../middleware/auth');
const { 
  validateSurveyResponse, 
  validateObjectId, 
  validatePagination 
} = require('../middleware/validation');
const { surveyLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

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
  surveyLimiter, 
  validateObjectId('id'), 
  validateSurveyResponse, 
  async (req, res) => {
    try {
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
      
      if (existingResponse && !survey.settings.allowMultipleResponses) {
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

// @route   GET /api/surveys/:id/responses
// @desc    Get all responses for a survey (admin only)
// @access  Private
router.get('/:id/responses', 
  authenticateToken, 
  validateObjectId('id'), 
  validatePagination, 
  async (req, res) => {
    try {
      const surveyId = req.params.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const sortBy = req.query.sortBy || 'createdAt';
      const sortOrder = req.query.sortOrder === 'asc' || req.query.sortOrder === '1' ? 1 : -1;

      // Verify survey exists and admin owns it
      const survey = await Survey.findById(surveyId);
      
      if (!survey) {
        return res.status(404).json({
          success: false,
          error: 'Survey not found'
        });
      }

      if (survey.creatorId.toString() !== req.admin._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied: You can only view responses to your own surveys'
        });
      }

      // Get responses with pagination
      const responses = await Response.getResponsesBySurvey(
        surveyId, 
        page, 
        limit, 
        sortBy, 
        sortOrder
      );

      const total = await Response.countDocuments({ surveyId });

      res.json({
        success: true,
        data: {
          responses,
          survey: {
            id: survey._id,
            title: survey.title,
            questions: survey.questions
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

// @route   DELETE /api/responses/:id
// @desc    Delete a specific response (admin only)
// @access  Private
router.delete('/:id', 
  authenticateToken, 
  validateObjectId('id'), 
  async (req, res) => {
    try {
      const responseId = req.params.id;

      // Find response and populate survey
      const response = await Response.findById(responseId).populate('surveyId');
      
      if (!response) {
        return res.status(404).json({
          success: false,
          error: 'Response not found'
        });
      }

      // Check if admin owns the survey
      if (response.surveyId.creatorId.toString() !== req.admin._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied: You can only delete responses to your own surveys'
        });
      }

      // Delete response
      await Response.findByIdAndDelete(responseId);

      // Decrement survey response count
      const survey = await Survey.findById(response.surveyId._id);
      if (survey && survey.responseCount > 0) {
        survey.responseCount -= 1;
        await survey.save();
      }

      res.json({
        success: true,
        message: 'Response deleted successfully'
      });

    } catch (error) {
      console.error('Delete response error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete response'
      });
    }
  }
);

module.exports = router;
