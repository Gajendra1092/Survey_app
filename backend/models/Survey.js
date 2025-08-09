const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },
  text: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    maxlength: [1000, 'Question text cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Question type is required'],
    enum: {
      values: ['text', 'radio'],
      message: 'Question type must be either text or radio'
    }
  },
  options: [{
    type: String,
    trim: true,
    maxlength: [200, 'Option text cannot exceed 200 characters']
  }],
  required: {
    type: Boolean,
    default: true
  }
}, { _id: false });

const surveySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Survey title is required'],
    trim: true,
    maxlength: [200, 'Survey title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Survey description cannot exceed 1000 characters']
  },
  questions: {
    type: [questionSchema],
    required: [true, 'Survey must have at least one question'],
    validate: {
      validator: function(questions) {
        return questions && questions.length > 0;
      },
      message: 'Survey must have at least one question'
    }
  },
  creatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: [true, 'Survey must have a creator']
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'inactive', 'expired'],
      message: 'Status must be active, inactive, or expired'
    },
    default: 'active'
  },
  expiresAt: {
    type: Date,
    default: null,
    validate: {
      validator: function(date) {
        return !date || date > new Date();
      },
      message: 'Expiration date must be in the future'
    }
  },
  responseCount: {
    type: Number,
    default: 0,
    min: 0
  },
  settings: {
    allowMultipleResponses: {
      type: Boolean,
      default: false
    },
    showResults: {
      type: Boolean,
      default: false
    },
    requireAuth: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for performance
surveySchema.index({ creatorId: 1 });
surveySchema.index({ status: 1 });
surveySchema.index({ expiresAt: 1 });
surveySchema.index({ createdAt: -1 });

// Virtual for checking if survey is expired
surveySchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Pre-save middleware to update status based on expiration
surveySchema.pre('save', function(next) {
  if (this.expiresAt && this.expiresAt < new Date() && this.status === 'active') {
    this.status = 'expired';
  }
  next();
});

// Static method to find active surveys
surveySchema.statics.findActive = function() {
  return this.find({
    status: 'active',
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  }).populate('creatorId', 'username');
};

// Static method to find surveys by creator
surveySchema.statics.findByCreator = function(creatorId) {
  return this.find({ creatorId })
    .populate('creatorId', 'username')
    .sort({ createdAt: -1 });
};

// Instance method to increment response count
surveySchema.methods.incrementResponseCount = async function() {
  this.responseCount += 1;
  return await this.save();
};

// Instance method to check if survey accepts responses
surveySchema.methods.canAcceptResponses = function() {
  if (this.status !== 'active') return false;
  if (this.expiresAt && this.expiresAt < new Date()) return false;
  return true;
};

module.exports = mongoose.model('Survey', surveySchema);
