const express = require('express');
const chatbotService = require('../services/chatbotService');
const { optionalAuth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Validation middleware for chat messages
const validateChatMessage = [
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters'),
  body('sessionId')
    .optional()
    .isString()
    .withMessage('Session ID must be a string'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

// Send message to chatbot
router.post('/message', optionalAuth, validateChatMessage, async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const userId = req.user?.id || null;

    // Process message through chatbot service
    const response = await chatbotService.processMessage(message, userId, sessionId);

    res.json({
      success: true,
      response: response.message,
      message: response.message,
      type: response.type,
      events: response.events,
      canBook: response.canBook,
      bookingSuccess: response.bookingSuccess,
      bookingData: response.bookingData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chatbot message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process message',
      response: "I'm experiencing technical difficulties. Please try again in a moment."
    });
  }
});

// Get chatbot status and capabilities
router.get('/status', (req, res) => {
  res.json({
    status: 'online',
    capabilities: [
      'Event search and recommendations',
      'Ticket booking (for logged-in users)',
      'Event information and details',
      'Venue and pricing information',
      'Account assistance',
      'Natural language processing'
    ],
    features: {
      aiPowered: true,
      bookingEnabled: true,
      multiLanguage: false,
      voiceSupport: false
    },
    version: '2.0.0'
  });
});

// Clear conversation history
router.delete('/conversation/:sessionId', optionalAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user?.id;

    // Only allow users to clear their own conversations
    const actualSessionId = sessionId === 'current' ? (userId || sessionId) : sessionId;
    
    chatbotService.clearConversationHistory(actualSessionId);

    res.json({
      success: true,
      message: 'Conversation history cleared'
    });

  } catch (error) {
    console.error('Clear conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear conversation history'
    });
  }
});

// Get suggested quick replies based on context
router.get('/quick-replies', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    
    const baseReplies = [
      'Show me upcoming concerts',
      'Find comedy shows',
      'What sports events are available?',
      'Book tickets for an event',
      'Check event prices'
    ];

    const userSpecificReplies = userId ? [
      'Show my bookings',
      'Find events near me',
      'Recommend events for me'
    ] : [
      'How do I create an account?',
      'What are the booking fees?'
    ];

    res.json({
      quickReplies: [...baseReplies, ...userSpecificReplies],
      categories: [
        { name: 'Music & Concerts', query: 'Show me music events' },
        { name: 'Sports & Games', query: 'Find sports events' },
        { name: 'Comedy & Standup', query: 'Show comedy shows' },
        { name: 'Theater & Arts', query: 'Find theater performances' }
      ]
    });

  } catch (error) {
    console.error('Quick replies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get quick replies'
    });
  }
});

// Health check for Ollama AI service
router.get('/ai-status', async (req, res) => {
  try {
    const ollamaService = require('../services/ollamaService');
    const isAvailable = await ollamaService.isOllamaAvailable();

    res.json({
      aiService: 'Ollama',
      status: isAvailable ? 'online' : 'offline',
      model: process.env.OLLAMA_MODEL || 'llama3.2:3b',
      fallbackMode: !isAvailable,
      message: isAvailable 
        ? 'AI service is running normally'
        : 'AI service unavailable, using fallback responses'
    });

  } catch (error) {
    console.error('AI status check error:', error);
    res.status(500).json({
      aiService: 'Ollama',
      status: 'error',
      message: 'Failed to check AI service status'
    });
  }
});

module.exports = router;