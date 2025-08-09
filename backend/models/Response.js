const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  surveyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey',
    required: [true, 'Survey ID is required']
  },
  userIdentifier: {
    type: String,
    required: [true, 'User identifier is required'],
    trim: true,
    maxlength: [100, 'User identifier cannot exceed 100 characters']
  },
  responses: {
    type: Map,
    of: String,
    required: [true, 'Responses are required'],
    validate: {
      validator: function(responses) {
        return responses && responses.size > 0;
      },
      message: 'At least one response is required'
    }
  },
  ipAddress: {
    type: String,
    required: true,
    validate: {
      validator: function(ip) {
        // Basic IP validation (IPv4 and IPv6)
        const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
        return ipv4Regex.test(ip) || ipv6Regex.test(ip) || ip === '::1' || ip === '127.0.0.1';
      },
      message: 'Invalid IP address format'
    }
  },
  userAgent: {
    type: String,
    default: '',
    maxlength: [500, 'User agent cannot exceed 500 characters']
  },
  submissionTime: {
    type: Number, // Time taken to complete survey in seconds
    min: 0,
    default: 0
  },
  metadata: {
    browserInfo: {
      type: String,
      default: ''
    },
    screenResolution: {
      type: String,
      default: ''
    },
    timezone: {
      type: String,
      default: ''
    }
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      // Convert Map to Object for JSON serialization
      if (ret.responses instanceof Map) {
        ret.responses = Object.fromEntries(ret.responses);
      }
      delete ret.__v;
      return ret;
    }
  }
});

// Compound index to prevent duplicate responses
responseSchema.index({ surveyId: 1, userIdentifier: 1 }, { unique: true });

// Additional indexes for performance
responseSchema.index({ surveyId: 1, createdAt: -1 });
responseSchema.index({ ipAddress: 1, createdAt: -1 });
responseSchema.index({ createdAt: -1 });

// Static method to check if user has already responded
responseSchema.statics.hasUserResponded = async function(surveyId, userIdentifier) {
  const response = await this.findOne({ surveyId, userIdentifier });
  return !!response;
};

// Static method to get responses for a survey with pagination
responseSchema.statics.getResponsesBySurvey = function(surveyId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1) {
  const skip = (page - 1) * limit;
  
  return this.find({ surveyId })
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit)
    .populate('surveyId', 'title questions');
};

// Static method to get response statistics
responseSchema.statics.getResponseStats = async function(surveyId) {
  const stats = await this.aggregate([
    { $match: { surveyId: new mongoose.Types.ObjectId(surveyId) } },
    {
      $group: {
        _id: null,
        totalResponses: { $sum: 1 },
        avgSubmissionTime: { $avg: '$submissionTime' },
        firstResponse: { $min: '$createdAt' },
        lastResponse: { $max: '$createdAt' }
      }
    }
  ]);

  return stats[0] || {
    totalResponses: 0,
    avgSubmissionTime: 0,
    firstResponse: null,
    lastResponse: null
  };
};

// Static method to get response analytics
responseSchema.statics.getResponseAnalytics = async function(surveyId) {
  const responses = await this.find({ surveyId }).populate('surveyId', 'questions');
  
  if (responses.length === 0) {
    return { totalResponses: 0, questionAnalytics: [] };
  }

  const survey = responses[0].surveyId;
  const questionAnalytics = [];

  survey.questions.forEach(question => {
    const questionResponses = responses.map(r => r.responses.get(question.id.toString())).filter(Boolean);
    
    const analytics = {
      questionId: question.id,
      questionText: question.text,
      questionType: question.type,
      totalResponses: questionResponses.length,
      responses: questionResponses
    };

    if (question.type === 'radio') {
      // Count frequency of each option
      const optionCounts = {};
      questionResponses.forEach(response => {
        optionCounts[response] = (optionCounts[response] || 0) + 1;
      });
      analytics.optionCounts = optionCounts;
    }

    questionAnalytics.push(analytics);
  });

  return {
    totalResponses: responses.length,
    questionAnalytics
  };
};

module.exports = mongoose.model('Response', responseSchema);
