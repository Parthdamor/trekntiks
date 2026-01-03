const ollamaService = require('./ollamaService');
const { query } = require('../config/database');

class ChatbotService {
  constructor() {
    this.conversationHistory = new Map(); // Store conversation history by session
  }

  async processMessage(message, userId = null, sessionId = null) {
    try {
      // Get conversation history for this session
      const historyKey = sessionId || userId || 'anonymous';
      const history = this.conversationHistory.get(historyKey) || [];

      // Add user message to history
      history.push({
        sender: 'user',
        text: message,
        timestamp: new Date()
      });

      // Check for event search and display requests
      const eventSearchResponse = await this.handleEventSearch(message, userId);
      if (eventSearchResponse) {
        // Add bot response to history
        history.push({
          sender: 'bot',
          text: eventSearchResponse.message,
          timestamp: new Date()
        });

        // Update conversation history
        this.conversationHistory.set(historyKey, history);
        return eventSearchResponse;
      }

      // Check if Ollama is available
      const isOllamaAvailable = await ollamaService.isOllamaAvailable();
      
      let response;
      if (isOllamaAvailable) {
        // Use Ollama AI for intelligent responses
        response = await ollamaService.chatWithContext(message, userId, history);
      } else {
        // Fallback to rule-based responses
        response = this.getFallbackResponse(message, userId);
      }

      // Handle booking requests
      if (response.type === 'booking_request') {
        const bookingResult = await this.processBookingRequest(
          response.data, 
          userId, 
          message
        );
        
        // Add booking result to response
        response.message = bookingResult.message;
        response.bookingSuccess = bookingResult.success;
        response.bookingData = bookingResult.data;
      }

      // Add bot response to history
      history.push({
        sender: 'bot',
        text: response.message,
        timestamp: new Date()
      });

      // Keep only last 10 messages in history
      if (history.length > 10) {
        history.splice(0, history.length - 10);
      }

      // Update conversation history
      this.conversationHistory.set(historyKey, history);

      return response;

    } catch (error) {
      console.error('Chatbot service error:', error);
      return {
        type: 'message',
        message: "I'm experiencing some technical difficulties. Please try again in a moment."
      };
    }
  }

  async handleEventSearch(message, userId) {
    const lowerMessage = message.toLowerCase();
    
    // Check for event search patterns including event name search
    const searchPatterns = [
      /show me (.*?) events?/i,
      /list (.*?) events?/i,
      /find (.*?) events?/i,
      /search (.*?) events?/i,
      /give me (.*?) list/i,
      /show (.*?) concerts?/i,
      /concerts?/i,
      /comedy shows?/i,
      /sports? events?/i,
      /theater shows?/i,
      /music events?/i,
      /upcoming events?/i,
      /all events?/i,
      /new events?/i,
      /latest events?/i,
      /recent events?/i,
      /fresh events?/i
    ];

    let category = null;
    let searchTerm = null;

    // First, extract category from message (priority over search term)
    // Check for category keywords anywhere in the message
    if (lowerMessage.includes('concert') || lowerMessage.includes('music')) {
      category = 'Music & Concerts';
    } else if (lowerMessage.includes('comedy') || lowerMessage.includes('standup')) {
      category = 'Comedy & Standup';
    } else if (lowerMessage.includes('sports') || lowerMessage.includes('game')) {
      category = 'Sports & Games';
    } else if (lowerMessage.includes('theater') || lowerMessage.includes('play') || lowerMessage.includes('arts')) {
      category = 'Theater & Arts';
    } else if (lowerMessage.includes('tech') || lowerMessage.includes('technology')) {
      category = 'Technology';
    } else if (lowerMessage.includes('food') || lowerMessage.includes('drink') || lowerMessage.includes('wine')) {
      category = 'Food & Drink';
    }

    // If category was found, don't extract search terms for category-based queries
    // Only extract search terms for non-category searches or additional keywords
    if (!category) {
      // Extract search term for event name/keyword search
      const searchMatch = message.match(/(?:search|find|show|list)(?:\s+me)?\s+(.+?)(?:\s+events?)?$/i);
      if (searchMatch) {
        const extractedTerm = searchMatch[1].trim();
        
        // Don't treat general words as search terms
        if (!['all', 'upcoming', 'new', 'latest', 'recent', 'fresh', 'events'].includes(extractedTerm.toLowerCase())) {
          searchTerm = extractedTerm;
          console.log('🔍 Extracted search term for event name:', searchTerm);
        }
      }
      
      // Also handle simple queries like "ai" or "jazz" without command words
      if (!searchTerm && message.trim().length > 0) {
        const simpleQuery = message.trim();
        // If it's a short query (likely an event name or keyword), use it as search term
        if (simpleQuery.length <= 20 && !['hi', 'hello', 'hey', 'help', 'thanks', 'thank you', 'ok', 'okay', 'yes', 'no'].includes(simpleQuery.toLowerCase())) {
          searchTerm = simpleQuery;
          console.log('🔍 Using simple query as search term:', searchTerm);
        }
      }
    } else {
      // Category was found - check if there are additional non-category keywords
      const searchMatch = message.match(/(?:search|find|show|list)(?:\s+me)?\s+(.+?)(?:\s+events?)?$/i);
      if (searchMatch) {
        const extractedTerm = searchMatch[1].trim();
        const categoryWords = ['concert', 'concerts', 'music', 'comedy', 'standup', 'sports', 'sport', 'game', 'games', 'theater', 'theatre', 'play', 'plays', 'arts', 'tech', 'technology', 'food', 'drink', 'wine'];
        const timeWords = ['upcoming', 'new', 'latest', 'recent', 'fresh', 'all'];
        
        const words = extractedTerm.toLowerCase().split(' ');
        const nonCategoryWords = words.filter(word => 
          !categoryWords.includes(word) && 
          !timeWords.includes(word) && 
          word.length > 2
        );
        
        if (nonCategoryWords.length > 0) {
          searchTerm = nonCategoryWords.join(' ');
          console.log('🔍 Extracted additional search term with category:', searchTerm);
        }
      }
    }

    // Check if user is asking for events
    const isEventRequest = searchPatterns.some(pattern => pattern.test(message)) ||
                          lowerMessage.includes('events') ||
                          lowerMessage.includes('show me') ||
                          lowerMessage.includes('list') ||
                          lowerMessage.includes('search') ||
                          lowerMessage.includes('find') ||
                          category !== null ||
                          searchTerm !== null;

    if (!isEventRequest) {
      return null;
    }

    try {
      console.log('🔍 Chatbot searching for events with category:', category, 'searchTerm:', searchTerm);
      
      // Build query based on category and search term - Always get fresh data
      let eventsQuery = `
        SELECT e.id, e.title, e.description, e.price, e.event_date, e.available_tickets, e.image_url,
               c.name as category_name, c.color as category_color,
               v.name as venue_name, v.city as venue_city,
               e.created_at, e.updated_at
        FROM events e
        LEFT JOIN categories c ON e.category_id = c.id
        LEFT JOIN venues v ON e.venue_id = v.id
        WHERE e.status = 'active'
      `;
      
      let queryParams = [];
      let paramCount = 0;
      
      if (category) {
        paramCount++;
        eventsQuery += ` AND c.name ILIKE $${paramCount}`;
        queryParams.push(`%${category}%`);
      }
      
      if (searchTerm) {
        paramCount++;
        eventsQuery += ` AND (e.title ILIKE $${paramCount} OR e.description ILIKE $${paramCount})`;
        queryParams.push(`%${searchTerm}%`);
      }
      
      // Show all events (past and future) to include newly created events
      eventsQuery += ' ORDER BY e.created_at DESC, e.event_date ASC LIMIT 8';

      console.log('📊 Executing chatbot events query:', eventsQuery);
      console.log('📊 Query params:', queryParams);
      
      const eventsResult = await query(eventsQuery, queryParams);
      console.log('📊 Chatbot found events:', eventsResult.rows.length);
      const events = eventsResult.rows;

      console.log('📊 Raw events from database:', events.map(e => ({
        id: e.id,
        title: e.title,
        category: e.category_name,
        created: e.created_at,
        eventDate: e.event_date
      })));

      if (events.length === 0) {
        console.log('❌ No events found for category:', category, 'searchTerm:', searchTerm);
        const searchContext = searchTerm ? `"${searchTerm}"` : (category ? `${category.toLowerCase()} events` : 'events');
        return {
          type: 'message',
          message: `I couldn't find any events matching ${searchContext} right now. Would you like to see other events? Try asking for 'all events' or 'latest events'.`
        };
      }

      // Format events for display
      const eventCards = events.map(event => {
        // Check if event is completed
        const isEventCompleted = new Date(event.event_date) < new Date();
        
        return {
          id: event.id,
          title: event.title,
          description: event.description?.substring(0, 100) + '...' || 'No description available',
          price: parseFloat(event.price),
          eventDate: event.event_date,
          availableTickets: event.available_tickets,
          imageUrl: event.image_url,
          isCompleted: isEventCompleted,
          category: {
            name: event.category_name,
            color: event.category_color
          },
          venue: {
            name: event.venue_name,
            city: event.venue_city
          }
        };
      });

      let messageText;
      if (searchTerm && category) {
        messageText = `🎉 Here are the ${category.toLowerCase()} events I found for "${searchTerm}"! Click "Book Tickets" on any event to open the booking page where you can complete your purchase:`;
      } else if (searchTerm) {
        messageText = `🎉 Here are the events I found for "${searchTerm}"! Click "Book Tickets" on any event to open the booking page where you can complete your purchase:`;
      } else {
        const categoryText = category ? `${category.toLowerCase()} ` : '';
        messageText = `🎉 Here are the ${categoryText}events I found for you! Click "Book Tickets" on any event to open the booking page where you can complete your purchase:`;
      }

      console.log('✅ Returning events to chatbot:', eventCards.length);
      
      return {
        type: 'event_list',
        message: messageText,
        events: eventCards,
        canBook: !!userId
      };

    } catch (error) {
      console.error('Event search error:', error);
      return {
        type: 'message',
        message: "I had trouble searching for events. Please try again in a moment."
      };
    }
  }

  async processBookingRequest(bookingData, userId, originalMessage) {
    try {
      if (!userId) {
        return {
          success: false,
          message: "I'd love to help you book tickets! However, you need to be logged in to make a booking. Please log in to your account and try again."
        };
      }

      const { eventId, quantity } = bookingData;

      if (!eventId || !quantity || quantity < 1) {
        return {
          success: false,
          message: "I need more information to book your tickets. Please specify which event you'd like to book and how many tickets you need."
        };
      }

      // Get event details
      const eventResult = await query(`
        SELECT e.id, e.title, e.price, e.available_tickets, e.event_date,
               v.name as venue_name, v.city as venue_city
        FROM events e
        JOIN venues v ON e.venue_id = v.id
        WHERE e.id = $1 AND e.status = 'active' AND e.event_date > CURRENT_TIMESTAMP
      `, [eventId]);

      if (eventResult.rows.length === 0) {
        return {
          success: false,
          message: "I couldn't find that event or it's no longer available for booking. The event may have already taken place or been cancelled."
        };
      }

      const event = eventResult.rows[0];

      // Check availability
      if (event.available_tickets < quantity) {
        return {
          success: false,
          message: `Sorry, there are only ${event.available_tickets} tickets available for "${event.title}". Please choose a smaller quantity.`
        };
      }

      // Check if user already has a booking for this event
      const existingBooking = await query(
        'SELECT id FROM bookings WHERE user_id = $1 AND event_id = $2 AND booking_status != $3',
        [userId, eventId, 'cancelled']
      );

      if (existingBooking.rows.length > 0) {
        return {
          success: false,
          message: `You already have a booking for "${event.title}". You can view your bookings in your profile.`
        };
      }

      // Calculate total amount
      const totalAmount = parseFloat(event.price) * quantity;

      // Generate booking reference
      const bookingReference = `EVT-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`.toUpperCase();

      // Create booking (using transaction)
      const client = await require('../config/database').getClient();
      
      try {
        await client.query('BEGIN');

        // Create booking
        const bookingResult = await client.query(
          `INSERT INTO bookings (
            user_id, event_id, quantity, total_amount, booking_reference
          ) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [userId, eventId, quantity, totalAmount, bookingReference]
        );

        const bookingId = bookingResult.rows[0].id;

        // Update available tickets
        await client.query(
          'UPDATE events SET available_tickets = available_tickets - $1 WHERE id = $2',
          [quantity, eventId]
        );

        // Create notification
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type, related_id, related_type)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            userId,
            'Booking Confirmed via Chat',
            `Your booking for "${event.title}" has been confirmed through our chat assistant. Reference: ${bookingReference}`,
            'booking',
            bookingId,
            'booking'
          ]
        );

        await client.query('COMMIT');

        return {
          success: true,
          message: `🎉 Great! I've successfully booked ${quantity} ticket(s) for "${event.title}" on ${new Date(event.event_date).toLocaleDateString()}.\n\n📋 Booking Details:\n• Reference: ${bookingReference}\n• Total: ₹${totalAmount.toFixed(2)}\n• Venue: ${event.venue_name}, ${event.venue_city}\n\nYou'll receive a confirmation email shortly. You can view your booking details in your profile.`,
          data: {
            bookingId,
            bookingReference,
            eventTitle: event.title,
            quantity,
            totalAmount,
            eventDate: event.event_date,
            venue: `${event.venue_name}, ${event.venue_city}`
          }
        };

      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }

    } catch (error) {
      console.error('Booking processing error:', error);
      return {
        success: false,
        message: "I encountered an error while processing your booking. Please try again or contact support if the issue persists."
      };
    }
  }

  getFallbackResponse(message, userId) {
    const lowerMessage = message.toLowerCase();

    // Booking intent detection
    if (lowerMessage.includes('book') || lowerMessage.includes('buy') || lowerMessage.includes('ticket')) {
      return {
        type: 'message',
        message: "I'd be happy to help you find events to book! Let me show you some upcoming events. Just ask me to 'show concerts', 'list comedy shows', 'find sports events', or 'show all events'. Then click 'Book Tickets' on any event that interests you to open the booking page!"
      };
    }

    // Greeting responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      const greeting = "Hello! I'm your EventHub assistant. I can help you discover amazing events and guide you to the booking page. Try asking me to 'show concerts', 'list comedy shows', or 'show all events'!";
      
      return {
        type: 'message',
        message: greeting
      };
    }

    // Price inquiries
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much')) {
      return {
        type: 'message',
        message: "💰 Our events range from ₹150 to ₹2,500 depending on the venue and artist. I can show you specific pricing for any event! Try asking 'show me concerts' to see events with prices, then click 'Book Tickets' to purchase."
      };
    }

    // Help responses
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return {
        type: 'message',
        message: "I'm here to help you discover events! I can:\n\n🔍 Find events by category (try: 'show concerts', 'list comedy shows')\n🎯 Search by event name (try: 'ai events', 'jazz', 'birthday party')\n🎫 Show event details with prices and venues\n💡 Answer questions about events\n📅 Display upcoming events\n🔗 Direct you to the booking page\n\nJust tell me what you're looking for!"
      };
    }

    // Default response with suggestions
    return {
      type: 'message',
      message: "I can help you find and book events! Try asking me:\n\n🎭 **By Category:**\n• 'Show me concerts'\n• 'List comedy shows'\n• 'Find sports events'\n• 'Show theater events'\n• 'Tech events'\n• 'Food festivals'\n\n🔍 **By Event Name:**\n• 'ai events'\n• 'jazz'\n• 'birthday party'\n• 'rock concert'\n\n📅 **General:**\n• 'Show all events'\n• 'New events'\n• 'Latest events'\n\nWhat type of events are you interested in?"
    };
  }

  clearConversationHistory(sessionId) {
    this.conversationHistory.delete(sessionId);
  }
}

module.exports = new ChatbotService();