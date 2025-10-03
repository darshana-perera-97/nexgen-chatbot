const { body, validationResult } = require('express-validator');
const validator = require('validator');

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Email validation
const validateEmail = () => {
  return body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required')
    .isLength({ max: 254 })
    .withMessage('Email must be less than 254 characters');
};

// Password validation (simplified for development)
const validatePassword = () => {
  return body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be between 6 and 128 characters');
};

// Name validation
const validateName = () => {
  return body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s\-'\.]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, apostrophes, and periods');
};

// Company validation
const validateCompany = () => {
  return body('company')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Company name must be less than 200 characters')
    .matches(/^[a-zA-Z0-9\s\-'\.&,()]+$/)
    .withMessage('Company name contains invalid characters');
};

// Phone validation
const validatePhone = () => {
  return body('phone')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number must be less than 20 characters')
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Invalid phone number format');
};

// Message validation
const validateMessage = () => {
  return body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
    .escape();
};

// Chatbot ID validation
const validateChatbotId = () => {
  return body('chatbotId')
    .isUUID()
    .withMessage('Valid chatbot ID is required');
};

// User ID validation
const validateUserId = () => {
  return body('userId')
    .isUUID()
    .withMessage('Valid user ID is required');
};

// Text message validation
const validateText = () => {
  return body('text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message text must be between 1 and 1000 characters')
    .escape();
};

// Master prompt validation
const validateMasterPrompt = () => {
  return body('masterPrompt')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Master prompt must be between 10 and 5000 characters')
    .escape();
};

// Style validation
const validateStyle = () => {
  return body('style')
    .optional()
    .isObject()
    .withMessage('Style must be an object');
};

// Color validation helper
const isValidColor = (color) => {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
};

// Style properties validation
const validateStyleProperties = () => {
  return body('style.bubbleVisitor')
    .optional()
    .custom((value) => {
      if (value && !isValidColor(value)) {
        throw new Error('Invalid bubbleVisitor color format');
      }
      return true;
    });
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();
  
  return (req, res, next) => {
    const key = req.ip + ':' + (req.body.email || req.body.userId || 'unknown');
    const now = Date.now();
    
    if (!attempts.has(key)) {
      attempts.set(key, { count: 0, resetTime: now + windowMs });
    }
    
    const attempt = attempts.get(key);
    
    if (now > attempt.resetTime) {
      attempt.count = 0;
      attempt.resetTime = now + windowMs;
    }
    
    if (attempt.count >= maxAttempts) {
      return res.status(429).json({
        error: 'Too many attempts',
        retryAfter: Math.ceil((attempt.resetTime - now) / 1000)
      });
    }
    
    attempt.count++;
    next();
  };
};

module.exports = {
  validateRequest,
  validateEmail,
  validatePassword,
  validateName,
  validateCompany,
  validatePhone,
  validateMessage,
  validateChatbotId,
  validateUserId,
  validateText,
  validateMasterPrompt,
  validateStyle,
  validateStyleProperties,
  sensitiveOperationLimit,
  isValidColor
};
