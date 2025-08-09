const morgan = require('morgan');

// Custom token for response time in milliseconds
morgan.token('response-time-ms', (req, res) => {
  const responseTime = res.getHeader('X-Response-Time');
  return responseTime ? `${responseTime}ms` : '-';
});

// Custom format for development
const developmentFormat = ':method :url :status :res[content-length] - :response-time-ms :date[clf]';

// Custom format for production
const productionFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time-ms';

// Logger configuration
const logger = {
  development: morgan(developmentFormat, {
    skip: (req, res) => res.statusCode < 400
  }),
  
  production: morgan(productionFormat, {
    skip: (req, res) => res.statusCode < 400,
    stream: {
      write: (message) => {
        console.log(message.trim());
      }
    }
  }),

  // Log all requests in development
  all: morgan(developmentFormat)
};

// Error logger
const errorLogger = (err, req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip || req.connection.remoteAddress;
  
  console.error(`[${timestamp}] ERROR: ${method} ${url} - IP: ${ip}`);
  console.error(`Error: ${err.message}`);
  
  if (process.env.NODE_ENV === 'development') {
    console.error(`Stack: ${err.stack}`);
  }
  
  next(err);
};

module.exports = {
  logger,
  errorLogger
};
