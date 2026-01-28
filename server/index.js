const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const chatbotRoutes = require('./routes/chatbot');
const reviewRoutes = require('./routes/reviews');
const couponRoutes = require('./routes/coupons');
const socialRoutes = require('./routes/social');
const venueRoutes = require('./routes/venues');
const ticketTypesRoutes = require('./routes/ticketTypes');
const db = require('./config/database');

const app = express();
// const PORT = process.env.PORT || 5000;

const PORT = 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting - More permissive for development
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // Higher limit for development
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration - Allow S3 bucket, production domain, and local development
app.use(cors({
  origin: [
    // Local development
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    // Production domain
    'http://trekntiks.com',
    'https://trekntiks.com',
    'http://www.trekntiks.com',
    'https://www.trekntiks.com',
    // S3 bucket URLs
    'http://my-trekntiks-bucket.s3-website.ap-south-1.amazonaws.com',
    'http://my-trekntiks-bucket.s3-website-ap-south-1.amazonaws.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('combined'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api', ticketTypesRoutes);

// Health check endpoints - Database-independent for ALB
// This endpoint always returns 200 OK, even if database is down
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'trekntiks-backend'
  });
});

// Readiness check - includes database connectivity status
app.get('/health/ready', (req, res) => {
  const dbHealth = db.checkHealth();
  const isReady = dbHealth.connected;

  res.status(isReady ? 200 : 503).json({
    status: isReady ? 'READY' : 'NOT_READY',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbHealth,
    service: 'trekntiks-backend'
  });
});

// Alias for backward compatibility
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'trekntiks-backend'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Listening on 0.0.0.0:${PORT}`);
});