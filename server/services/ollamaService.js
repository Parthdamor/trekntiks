const axios = require('axios');
const { query } = require('../config/database');

class OllamaService {
  constructor() {
    this.baseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3.2:3b';
    this.timeout = parseInt(process.env.OLLAMA_TIMEOUT) || 30000;
  }

  async generateResponse(prompt, context = {}) {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/generate`,
        {
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 500,
          }
        },
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      return response.data.response;
    } catch (error) {
      console.error('Ollama API error:', error.message);
      throw new Error('AI service temporarily unavailable');
    }
  }

  async chatWithContext(message, userId = null, conversationHistory = []) {
    try {
      // Get user context if authenticated
      let userContext = '';
      if (userId) {
        const userResult = await query(
          'SELECT first_name, last_name FROM users WHERE id = $1',
          [userId]
        );
        if (userResult.rows.length > 0) {
          const user = userResult.rows[0];
          userContext = `User: ${user.first_name} ${user.last_name} (ID: ${userId})`;
        }
      }

      // Get current events for context
      const eventsResult = await query(`
        SELECT e.id, e.title, e.price, e.event_date, e.available_tickets,
               c.name as category, v.name as venue, v.city
        FROM events e
        JOIN categories c ON e.category_id = c.id
        JOIN venues v ON e.venue_id = v.id
        WHERE e.status = 'active' AND e.event_date > CURRENT_TIMESTAMP
        ORDER BY e.event_date ASC
        LIMIT 10
      `);

      const events = eventsResult.rows;
      const eventsContext = events.map(e => 
        `Event ID: ${e.id}, Title: "${e.title}", Category: ${e.category}, Price: $${e.price}, Date: ${e.event_date}, Venue: ${e.venue} (${e.city}), Available: ${e.available_tickets} tickets`
      ).join('\n');

      // Build conversation history
      const historyContext = conversationHistory.length > 0 
        ? conversationHistory.map(msg => `${msg.sender}: ${msg.text}`).join('\n')
        : '';

      // Create comprehensive prompt
      const systemPrompt = `You are EventHub Assistant, an AI chatbot for an event booking platform. You can help users find events, get information, and BOOK TICKETS directly through chat.

IMPORTANT CAPABILITIES:
1. Search and recommend events based on user preferences
2. Provide event details (price, date, venue, availability)
3. BOOK TICKETS for users (if they're logged in)
4. Answer questions about events, venues, and booking process
5. Help with account-related queries

BOOKING PROCESS:
- If user wants to book an event, ask for: Event ID/Name, Number of tickets
- Confirm booking details before processing
- Only authenticated users can book tickets
- Check ticket availability before confirming

CURRENT EVENTS AVAILABLE:
${eventsContext}

${userContext ? `CURRENT USER: ${userContext}` : 'USER: Not logged in (cannot book tickets)'}

${historyContext ? `CONVERSATION HISTORY:\n${historyContext}` : ''}

USER MESSAGE: "${message}"

Respond naturally and helpfully. If the user wants to book tickets, guide them through the process. Be conversational but informative. If you need to book tickets, respond with a JSON object in this format:
{
  "type": "booking_request",
  "eventId": number,
  "quantity": number,
  "message": "your response message"
}

Otherwise, just respond with helpful text.`;

      const response = await this.generateResponse(systemPrompt);
      
      // Check if response contains booking request
      try {
        const jsonMatch = response.match(/\{[\s\S]*"type":\s*"booking_request"[\s\S]*\}/);
        if (jsonMatch) {
          const bookingData = JSON.parse(jsonMatch[0]);
          return {
            type: 'booking_request',
            data: bookingData,
            message: bookingData.message || response
          };
        }
      } catch (e) {
        // Not a booking request, continue with regular response
      }

      return {
        type: 'message',
        message: response
      };

    } catch (error) {
      console.error('Chat context error:', error);
      return {
        type: 'message',
        message: "I'm having trouble processing your request right now. Please try again or contact support if the issue persists."
      };
    }
  }

  async isOllamaAvailable() {
    try {
      const response = await axios.get(`${this.baseURL}/api/tags`, {
        timeout: 5000
      });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new OllamaService();