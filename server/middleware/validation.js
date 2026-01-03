const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('❌ Validation failed for request body:', JSON.stringify(req.body, null, 2));
    console.log('❌ Validation errors:', errors.array());
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  console.log('✅ Validation passed for request body:', JSON.stringify(req.body, null, 2));
  next();
};

// User registration validation
const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  handleValidationErrors
];

// User login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Event creation validation
const validateEvent = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Event title is required')
    .isLength({ min: 3, max: 300 })
    .withMessage('Event title must be between 3 and 300 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Event description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Event description must be between 10 and 2000 characters'),
  body('categoryId')
    .notEmpty()
    .withMessage('Category is required')
    .custom((value) => {
      console.log('🏷️ Validating categoryId:', value, typeof value);
      const categoryId = parseInt(value);
      if (isNaN(categoryId) || categoryId < 1) {
        console.log('❌ Invalid category ID:', value);
        throw new Error('Valid category ID is required');
      }
      console.log('✅ Category ID validation passed:', categoryId);
      return true;
    }),
  body('venueId')
    .optional({ nullable: true, checkFalsy: true }),
  body('eventDate')
    .notEmpty()
    .withMessage('Event date is required')
    .custom((value) => {
      console.log('🗓️ Validating eventDate:', value, typeof value);
      
      // Check if it's a valid date
      const eventDate = new Date(value);
      if (isNaN(eventDate.getTime())) {
        console.log('❌ Invalid date format:', value);
        throw new Error('Event date must be a valid date');
      }
      
      // Check if it's not in the past (allow today)
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (eventDate < today) {
        console.log('❌ Date is in the past:', eventDate, 'vs today:', today);
        throw new Error('Event date cannot be in the past');
      }
      
      console.log('✅ Date validation passed:', eventDate);
      return true;
    }),
  body('endDate')
    .optional({ nullable: true, checkFalsy: true })
    .custom((value, { req }) => {
      if (value && value.trim() !== '' && req.body.eventDate) {
        const endDate = new Date(value);
        const eventDate = new Date(req.body.eventDate);
        
        if (isNaN(endDate.getTime())) {
          throw new Error('End date must be a valid date');
        }
        
        if (endDate <= eventDate) {
          throw new Error('End date must be after event date');
        }
      }
      return true;
    }),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .custom((value) => {
      console.log('💰 Validating price:', value, typeof value);
      const price = parseFloat(value);
      if (isNaN(price)) {
        console.log('❌ Price is not a number:', value);
        throw new Error('Price must be a number');
      }
      if (price < 0) {
        console.log('❌ Price is negative:', price);
        throw new Error('Price must be a positive number');
      }
      console.log('✅ Price validation passed:', price);
      return true;
    }),
  body('totalTickets')
    .notEmpty()
    .withMessage('Total tickets is required')
    .isInt({ min: 1 })
    .withMessage('Total tickets must be at least 1'),
  body('ageRestriction')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 0, max: 21 })
    .withMessage('Age restriction must be between 0 and 21'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('imageUrl')
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      if (value && value.trim() !== '') {
        // Simple URL validation
        try {
          new URL(value);
          return true;
        } catch {
          throw new Error('Image URL must be a valid URL');
        }
      }
      return true;
    }),
  handleValidationErrors
];

// Booking validation
const validateBooking = [
  body('eventId')
    .isInt({ min: 1 })
    .withMessage('Valid event ID is required'),
  body('quantity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Quantity must be between 1 and 10'),
  body('specialRequests')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Special requests must not exceed 500 characters'),
  handleValidationErrors
];

// Review validation
const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must not exceed 1000 characters'),
  handleValidationErrors
];

// Venue validation
const validateVenue = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Venue name must be between 2 and 200 characters'),
  body('address')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Address must be between 10 and 500 characters'),
  body('city')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),
  body('country')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Country must be between 2 and 100 characters'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be at least 1'),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  handleValidationErrors
];

// Category validation
const validateCategory = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Icon must not exceed 100 characters'),
  body('color')
    .optional()
    .matches(/^#[0-9A-F]{6}$/i)
    .withMessage('Color must be a valid hex color code'),
  handleValidationErrors
];

// ID parameter validation
const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID is required'),
  handleValidationErrors
];

// Event ID parameter validation for social routes
const validateEventId = [
  param('eventId')
    .isInt({ min: 1 })
    .withMessage('Valid event ID is required'),
  handleValidationErrors
];

// Organizer ID parameter validation for social routes
const validateOrganizerId = [
  param('organizerId')
    .isInt({ min: 1 })
    .withMessage('Valid organizer ID is required'),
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
  handleValidationErrors
];

module.exports = {
  validateRegistration,
  validateLogin,
  validateEvent,
  validateBooking,
  validateReview,
  validateVenue,
  validateCategory,
  validateId,
  validateEventId,
  validateOrganizerId,
  validatePagination,
  handleValidationErrors
};