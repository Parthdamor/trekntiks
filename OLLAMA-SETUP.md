# Ollama AI Setup Guide for EventHub Chatbot

EventHub now features an intelligent AI-powered chatbot that can help users find events and **book tickets directly through chat**! The chatbot uses Ollama for natural language processing.

## 🤖 Chatbot Features

### ✅ **Core Capabilities**
- **Natural Language Understanding** - Powered by Ollama AI
- **Event Search & Recommendations** - Find events by category, date, venue
- **Direct Ticket Booking** - Book tickets through conversational interface
- **Real-time Event Information** - Get pricing, availability, venue details
- **User Context Awareness** - Personalized responses for logged-in users
- **Fallback Mode** - Works even if Ollama is offline

### 🎫 **Booking Through Chat**
- Users can say: "Book 2 tickets for Rock Concert"
- AI understands natural language booking requests
- Confirms details before processing
- Handles payment and generates booking references
- Sends confirmation notifications

## 🚀 Ollama Installation

### 1. Install Ollama

#### **Windows/Mac/Linux:**
```bash
# Visit https://ollama.ai and download the installer
# OR use curl (Linux/Mac):
curl -fsSL https://ollama.ai/install.sh | sh
```

#### **Docker (Alternative):**
```bash
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

### 2. Download AI Model

```bash
# Download the recommended model (3B parameters - good balance of speed/quality)
ollama pull llama3.2:3b

# OR for better quality (requires more RAM):
ollama pull llama3.2:7b

# OR for fastest responses (smaller model):
ollama pull llama3.2:1b
```

### 3. Start Ollama Service

```bash
# Start Ollama (usually starts automatically after installation)
ollama serve

# Verify it's running
curl http://localhost:11434/api/tags
```

### 4. Configure EventHub

Update your `server/.env` file:
```env
# Ollama AI Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TIMEOUT=30000
```

## 🔧 Configuration Options

### **Model Selection**
| Model | Size | RAM Required | Speed | Quality |
|-------|------|--------------|-------|---------|
| `llama3.2:1b` | 1.3GB | 4GB | Fastest | Good |
| `llama3.2:3b` | 2.0GB | 8GB | Fast | Better |
| `llama3.2:7b` | 4.1GB | 16GB | Moderate | Best |

### **Environment Variables**
```env
OLLAMA_BASE_URL=http://localhost:11434  # Ollama server URL
OLLAMA_MODEL=llama3.2:3b               # AI model to use
OLLAMA_TIMEOUT=30000                   # Request timeout (ms)
```

## 🧪 Testing the Chatbot

### 1. **Check AI Status**
```bash
# Test Ollama directly
curl -X POST http://localhost:11434/api/generate \
  -H "Content-Type: application/json" \
  -d '{"model": "llama3.2:3b", "prompt": "Hello!", "stream": false}'

# Check EventHub AI status
curl http://localhost:5000/api/chatbot/ai-status
```

### 2. **Test Chatbot API**
```bash
# Send a message to the chatbot
curl -X POST http://localhost:5000/api/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{"message": "Show me upcoming concerts"}'
```

### 3. **Test Booking Through Chat**
1. Log in to EventHub
2. Open chatbot (bottom-right corner)
3. Try: "Book 2 tickets for Rock Concert"
4. Follow the AI's booking process

## 💬 Example Conversations

### **Event Discovery**
```
User: "Show me comedy shows this weekend"
AI: "I found several comedy shows this weekend! Here are the available options:
     1. Comedy Night Extravaganza - $35, Saturday 8:30 PM
     2. Stand-up Special - $40, Sunday 7:00 PM
     Would you like to book tickets for any of these?"
```

### **Direct Booking**
```
User: "Book 3 tickets for the comedy show on Saturday"
AI: "I'd be happy to book 3 tickets for Comedy Night Extravaganza on Saturday!
     
     📋 Booking Details:
     • Event: Comedy Night Extravaganza
     • Date: Saturday, 8:30 PM
     • Tickets: 3
     • Total: $105.00
     • Venue: Comedy Club Downtown
     
     Should I proceed with this booking?"

User: "Yes, book it"
AI: "🎉 Great! I've successfully booked 3 tickets for you!
     Reference: EVT-ABC123
     You'll receive a confirmation email shortly."
```

## 🔧 Troubleshooting

### **Ollama Not Running**
```bash
# Check if Ollama is running
ps aux | grep ollama

# Start Ollama service
ollama serve

# Check logs
ollama logs
```

### **Model Not Found**
```bash
# List available models
ollama list

# Pull the required model
ollama pull llama3.2:3b
```

### **Connection Issues**
```bash
# Test Ollama connection
curl http://localhost:11434/api/tags

# Check EventHub logs
cd server && npm run dev
```

### **Performance Issues**
- Use smaller model (`llama3.2:1b`) for faster responses
- Increase `OLLAMA_TIMEOUT` for complex queries
- Ensure sufficient RAM for the model

## 🚀 Production Deployment

### **Docker Compose Setup**
```yaml
version: '3.8'
services:
  ollama:
    image: ollama/ollama
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    environment:
      - OLLAMA_MODELS=llama3.2:3b

  eventhub-server:
    build: ./server
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
    depends_on:
      - ollama

volumes:
  ollama_data:
```

### **Cloud Deployment**
- Use GPU instances for better performance
- Consider Ollama cloud services for production
- Set up proper monitoring and scaling

## 📊 Monitoring

### **Health Checks**
- `/api/chatbot/ai-status` - Check AI service status
- `/api/chatbot/status` - Get chatbot capabilities
- Monitor response times and error rates

### **Metrics to Track**
- AI response time
- Booking success rate through chat
- User engagement with chatbot
- Fallback mode usage

## 🔒 Security Considerations

- Ollama runs locally (no data sent to external services)
- User authentication required for bookings
- Input validation and sanitization
- Rate limiting on chatbot endpoints

## 🎯 Advanced Features

### **Custom Prompts**
Modify `server/services/ollamaService.js` to customize AI behavior:
- Add business-specific knowledge
- Implement custom booking flows
- Add multi-language support

### **Integration Options**
- Connect to external event APIs
- Add payment processing
- Implement voice chat
- Add image recognition for event posters

---

## 🚀 Quick Start

1. **Install Ollama**: `curl -fsSL https://ollama.ai/install.sh | sh`
2. **Download Model**: `ollama pull llama3.2:3b`
3. **Start Service**: `ollama serve`
4. **Start EventHub**: `npm run dev`
5. **Test Chatbot**: Open EventHub and click the chat button!

The chatbot will automatically detect if Ollama is available and use AI responses. If Ollama is offline, it falls back to rule-based responses while maintaining full booking functionality.

**Happy chatting and booking! 🎉**