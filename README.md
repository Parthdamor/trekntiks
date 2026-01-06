# 🎉 EventHub - Professional Event Booking Platform

A comprehensive full-stack event booking platform built with React, Node.js, Express, and PostgreSQL. Features advanced booking management, AI-powered chatbot, QR code tickets, maps integration, and professional admin panels.

## 🌟 Key Features

### � **Cnomplete Event Management**
- **Multi-Category Events**: Music & Concerts, Sports & Games, Comedy & Standup, Theater & Arts
- **Advanced Search & Filtering**: Search by name, venue, category, price range, date range
- **Real-time Event Discovery**: Location-based nearby events with maps integration
- **Professional Event Details**: Comprehensive information with venue maps and reviews

### 🎯 **Advanced Booking System**
- **QR Code Digital Tickets**: Professional tickets with QR validation system
- **Payment Integration**: Secure payment processing with PDF receipts
- **Coupon & Discount System**: Flexible discount codes with usage limits
- **Booking Management**: Complete booking history and ticket management

### 🤖 **AI-Powered Features (Ollama Integration)**
- **Smart Chatbot**: Ollama-powered AI assistant with natural language understanding
- **Direct Ticket Booking**: Book tickets through conversational interface
- **Event Recommendations**: AI-powered personalized event suggestions
- **Multi-Model Support**: Flexible AI model selection (llama3.2:1b/3b/7b)
- **Fallback Mode**: Works even when AI service is offline
- **Real-time Support**: 24/7 intelligent customer assistance

### 🗺️ **Maps & Location Services**
- **Venue Location Maps**: Google Maps integration with directions
- **Nearby Events Discovery**: Location-based event recommendations
- **Interactive Maps**: Venue details with facilities and contact information
- **Distance Calculation**: Real-time distance to events from user location

### ⭐ **Social & Review System**
- **Enhanced Reviews**: Photo uploads, rating statistics, and interactions
- **Social Features**: Wishlist, follow organizers, share events
- **Review Analytics**: Rating distribution and helpful vote system
- **Community Engagement**: Like reviews, report inappropriate content

### 👨‍💼 **Professional Admin Panels**
- **Admin Dashboard**: Complete platform management with analytics
- **Organizer Panel**: Event creation, booking management, and insights
- **Venue Management**: Comprehensive venue CRUD with facilities
- **User Management**: Role-based access control and user analytics

### 📧 **Communication System**
- **Email Notifications**: Booking confirmations, reminders, and updates
- **Professional Templates**: Responsive HTML email designs
- **Real-time Notifications**: Instant updates for bookings and events
- **Multi-language Support**: Gujarati and English interface

## 🏗️ **Technical Architecture**

### **Frontend (React)**
```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Admin/          # Admin panel components
│   │   ├── Chatbot/        # AI chatbot interface
│   │   ├── Layout/         # Header, footer, navigation
│   │   ├── Maps/           # Google Maps integration
│   │   ├── Payment/        # Payment and coupon system
│   │   ├── Reviews/        # Review and rating system
│   │   ├── Social/         # Social features (wishlist, follow)
│   │   └── Tickets/        # QR code tickets and validation
│   ├── pages/              # Main application pages
│   │   ├── Admin/          # Admin management pages
│   │   ├── Auth/           # Login and registration
│   │   └── Organizer/      # Organizer dashboard pages
│   ├── services/           # API integration and utilities
│   └── contexts/           # React context providers
```

### **Backend (Node.js + Express)**
```
server/
├── routes/                 # API endpoints
│   ├── auth.js            # Authentication & authorization
│   ├── events.js          # Event management & search
│   ├── bookings.js        # Booking system with QR codes
│   ├── reviews.js         # Review system with interactions
│   ├── social.js          # Wishlist, follow, share features
│   ├── coupons.js         # Discount and coupon system
│   ├── venues.js          # Venue management
│   └── chatbot.js         # AI chatbot integration
├── services/              # Business logic services
│   ├── emailService.js    # Email notifications
│   ├── chatbotService.js  # AI chatbot logic
│   └── ollamaService.js   # Ollama AI integration
├── middleware/            # Express middleware
│   ├── auth.js           # JWT authentication
│   └── validation.js     # Request validation
├── migrations/           # Database schema migrations
└── seeds/               # Sample data seeding
```

### **Database (PostgreSQL)**
```sql
-- Core Tables
users, categories, venues, events, bookings

-- Advanced Features
reviews, review_likes, review_reports
coupons, coupon_usage
wishlists, follows, event_shares
admin_logs

-- QR Code Integration
bookings.qr_code (Base64 QR code data)
```

## 🚀 **Quick Start Guide**

### **Prerequisites**
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Git

### **⚠️ Important: Missing Dependencies Fix**
If you encounter `Cannot find module 'qrcode'` error when starting the server:
```bash
cd server
npm install qrcode
```

### **1. Clone Repository**
```bash
git clone <repository-url>
cd eventhub
```

### **2. Install Dependencies**
```bash
# Install all dependencies (root, server, client)
npm run install-all

# Or install individually
npm install                    # Root dependencies
cd server && npm install      # Server dependencies
cd ../client && npm install   # Client dependencies
```

### **3. Database Setup**
```bash
# Create PostgreSQL database
createdb eventhub_db

# Configure environment variables
cp server/.env.example server/.env
# Edit server/.env with your database credentials

# Run migrations and seed data
cd server
npm run migrate
npm run seed
```

### **4. Start Development Servers**
```bash
# Option 1: Start both servers simultaneously
npm run dev

# Option 2: Start individually
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend  
cd client && npm start
```

### **5. Access Application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Admin Panel**: http://localhost:3000/admin
- **Organizer Panel**: http://localhost:3000/organizer

## 🔐 **Default Login Credentials**

```bash
# Admin Account
Email: admin@eventhub.com
Password: admin123

# Organizer Account  
Email: organizer@eventhub.com
Password: organizer123

# Regular User Account
Email: user@eventhub.com
Password: user123
```

## 🛠️ **Environment Configuration**

### **Server Environment (.env)**
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eventhub_db
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Client URL
CLIENT_URL=http://localhost:3000

# AI Chatbot (Ollama Integration)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TIMEOUT=30000

# Maps Integration (Optional)
GOOGLE_MAPS_API_KEY=your_google_maps_key
MAPBOX_TOKEN=your_mapbox_token
```

### **Client Environment (.env)**
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Maps Integration
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_key
REACT_APP_MAPBOX_TOKEN=your_mapbox_token
```

## 🤖 **Ollama AI Setup & Configuration**

### **What is Ollama?**
Ollama is a local AI service that powers EventHub's intelligent chatbot. It runs entirely on your machine, ensuring privacy and fast responses without sending data to external services.

### **Supported AI Models**

| Model | Size | RAM Required | Speed | Quality | Best For |
|-------|------|--------------|-------|---------|----------|
| `llama3.2:1b` | 1.3GB | 4GB+ | ⚡ Fastest | ⭐⭐⭐ Good | Quick responses, low-end hardware |
| `llama3.2:3b` | 2.0GB | 8GB+ | ⚡⚡ Fast | ⭐⭐⭐⭐ Better | **Recommended balance** |
| `llama3.2:7b` | 4.1GB | 16GB+ | ⚡ Moderate | ⭐⭐⭐⭐⭐ Best | High-quality responses, powerful hardware |

### **Quick Ollama Setup**

#### **1. Install Ollama**
```bash
# Windows/Mac/Linux - Visit https://ollama.ai
# OR Linux/Mac with curl:
curl -fsSL https://ollama.ai/install.sh | sh

# Docker alternative:
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

#### **2. Download AI Model**
```bash
# Recommended model (good balance of speed/quality)
ollama pull llama3.2:3b

# For faster responses (smaller model):
ollama pull llama3.2:1b

# For best quality (requires more RAM):
ollama pull llama3.2:7b
```

#### **3. Start Ollama Service**
```bash
# Start Ollama (usually auto-starts after installation)
ollama serve

# Verify it's running
curl http://localhost:11434/api/tags
```

#### **4. Configure EventHub**
Add to your `server/.env`:
```bash
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TIMEOUT=30000
```

### **AI Chatbot Capabilities**

#### **🎯 Event Discovery**
```
User: "Show me comedy shows this weekend"
AI: "I found several comedy shows this weekend! Here are the options:
     1. Comedy Night Extravaganza - $35, Saturday 8:30 PM
     2. Stand-up Special - $40, Sunday 7:00 PM
     Would you like to book tickets for any of these?"
```

#### **🎫 Direct Booking Through Chat**
```
User: "Book 3 tickets for the comedy show on Saturday"
AI: "I'd be happy to book 3 tickets for Comedy Night Extravaganza!
     
     📋 Booking Details:
     • Event: Comedy Night Extravaganza
     • Date: Saturday, 8:30 PM  
     • Tickets: 3
     • Total: $105.00
     
     Should I proceed with this booking?"

User: "Yes, book it"
AI: "🎉 Great! I've successfully booked 3 tickets for you!
     Reference: EVT-ABC123
     You'll receive a confirmation email shortly."
```

#### **🔍 Smart Search & Recommendations**
- Natural language event search
- Category-based filtering (music, comedy, sports, theater)
- Price and availability checking
- Venue information and directions
- Personalized recommendations based on user history

### **Testing Your AI Setup**

#### **1. Test Ollama Directly**
```bash
# Test Ollama API
curl -X POST http://localhost:11434/api/generate \
  -H "Content-Type: application/json" \
  -d '{"model": "llama3.2:3b", "prompt": "Hello!", "stream": false}'
```

#### **2. Test EventHub AI Integration**
```bash
# Check AI status
curl http://localhost:5000/api/chatbot/ai-status

# Test chatbot message
curl -X POST http://localhost:5000/api/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{"message": "Show me upcoming concerts"}'
```

#### **3. Test in Browser**
1. Start EventHub: `npm run dev`
2. Open http://localhost:3000
3. Click chatbot icon (bottom-right)
4. Try: "Show me comedy shows" or "Book tickets for Rock Concert"

### **AI Performance Optimization**

#### **Model Selection Guide**
- **Development**: Use `llama3.2:1b` for fast iteration
- **Production**: Use `llama3.2:3b` for balanced performance
- **High-end**: Use `llama3.2:7b` for best quality responses

#### **Hardware Requirements**
```bash
# Minimum (llama3.2:1b)
- RAM: 4GB+
- Storage: 2GB
- CPU: Any modern processor

# Recommended (llama3.2:3b)  
- RAM: 8GB+
- Storage: 3GB
- CPU: Multi-core processor

# Optimal (llama3.2:7b)
- RAM: 16GB+
- Storage: 5GB
- CPU: High-performance processor
- GPU: Optional but recommended
```

### **Troubleshooting AI Issues**

#### **Ollama Not Running**
```bash
# Check if Ollama is running
ps aux | grep ollama

# Start Ollama service
ollama serve

# Check Ollama logs
ollama logs
```

#### **Model Not Found**
```bash
# List available models
ollama list

# Pull required model
ollama pull llama3.2:3b

# Remove unused models to save space
ollama rm llama3.2:1b
```

#### **Slow AI Responses**
```bash
# Use smaller model for faster responses
ollama pull llama3.2:1b

# Update .env file
OLLAMA_MODEL=llama3.2:1b

# Increase timeout if needed
OLLAMA_TIMEOUT=45000
```

#### **AI Service Offline**
EventHub automatically falls back to rule-based responses when Ollama is unavailable:
- Event search still works
- Booking guidance provided
- Basic help and information available
- Full functionality restored when AI comes back online

### **Production Deployment with AI**

#### **Docker Compose with Ollama**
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
    restart: unless-stopped

  eventhub-server:
    build: ./server
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
      - OLLAMA_MODEL=llama3.2:3b
    depends_on:
      - ollama
      - postgres
    restart: unless-stopped

volumes:
  ollama_data:
```

#### **Cloud Deployment Options**
- **GPU Instances**: Use cloud GPU instances for better AI performance
- **Ollama Cloud**: Consider Ollama cloud services for production
- **Load Balancing**: Multiple Ollama instances for high traffic
- **Monitoring**: Set up health checks and performance monitoring

### **AI Analytics & Monitoring**

#### **Available Endpoints**
```bash
GET /api/chatbot/ai-status        # Check AI service health
GET /api/chatbot/status           # Get chatbot capabilities  
POST /api/chatbot/message         # Send message to AI
GET /api/chatbot/quick-replies    # Get suggested responses
```

#### **Metrics to Monitor**
- AI response time and accuracy
- Booking success rate through chat
- User engagement with chatbot
- Fallback mode usage frequency
- Model performance and resource usage

## 📱 **Feature Documentation**

### **🎫 QR Code Tickets**
- Automatic QR generation on booking confirmation
- Professional ticket design with event details
- Real-time validation system for venue staff
- Mobile-friendly ticket display and download

### **🗺️ Maps Integration**
- Google Maps embed for venue locations
- One-click directions to venues
- Nearby events discovery based on user location
- Interactive maps with venue facilities

### **⭐ Enhanced Review System**
- Photo uploads with reviews (max 5 images)
- Rating statistics and distribution charts
- Like/unlike reviews and report system
- Sorting by newest, oldest, rating, helpfulness

### **🤖 AI Chatbot**
- Ollama-powered conversational AI
- Event recommendations based on preferences
- Booking assistance and process guidance
- Multi-language support (English/Gujarati)

### **💰 Coupon System**
- Percentage and fixed amount discounts
- Event-specific or platform-wide coupons
- Usage limits per coupon and per user
- Expiry date management

### **👥 Social Features**
- Wishlist events for later booking
- Follow favorite organizers
- Share events on social platforms
- Real interested count (not random numbers)

## 🎯 **User Roles & Permissions**

### **👤 Regular Users**
- Browse and search events
- Book tickets with QR codes
- Write reviews and ratings
- Manage wishlist and bookings
- Follow organizers

### **🎪 Organizers**
- Create and manage events
- View booking analytics
- Manage venue information
- Create discount coupons
- Monitor reviews and ratings

### **👨‍💼 Administrators**
- Complete platform management
- User and organizer management
- Venue and category management
- Review moderation
- System analytics and logs

## 📊 **Analytics & Insights**

### **Admin Analytics**
- Total users, events, bookings, revenue
- User registration trends
- Popular event categories
- Revenue analytics with charts

### **Organizer Analytics**
- Event performance metrics
- Booking patterns and trends
- Revenue tracking
- Attendee demographics

## 🔧 **API Documentation**

### **Authentication Endpoints**
```bash
POST /api/auth/register      # User registration
POST /api/auth/login         # User login
GET  /api/auth/profile       # Get user profile
PUT  /api/auth/profile       # Update profile
```

### **Event Management**
```bash
GET    /api/events                    # List events with filters
GET    /api/events/:id               # Get event details
POST   /api/events                   # Create event (Organizer/Admin)
PUT    /api/events/:id               # Update event
DELETE /api/events/:id               # Delete event
GET    /api/events/nearby            # Nearby events by location
```

### **Booking System**
```bash
POST /api/bookings                   # Create booking with QR code
GET  /api/bookings                   # User bookings
GET  /api/bookings/validate/:ref     # Validate QR ticket
PUT  /api/bookings/:id/cancel        # Cancel booking
```

### **Review System**
```bash
GET    /api/reviews/event/:id        # Get event reviews
POST   /api/reviews                  # Create review
PUT    /api/reviews/:id              # Update review
DELETE /api/reviews/:id              # Delete review
POST   /api/reviews/:id/like         # Like/unlike review
POST   /api/reviews/:id/report       # Report review
```

### **Social Features**
```bash
POST /api/social/wishlist/:eventId   # Add/remove from wishlist
POST /api/social/follow/:organizerId # Follow/unfollow organizer
POST /api/social/share/:eventId      # Share event
GET  /api/social/wishlist            # Get user wishlist
GET  /api/social/following           # Get followed organizers
```

## 🧪 **Testing**

### **Backend Testing**
```bash
cd server

# Test database connection
npm run check
node test-db-connection.js

# Test API endpoints
node test-events-api.js
node test-social-tables.js

# Test specific features
node simple-test.js
```

### **Frontend Testing**
```bash
cd client

# Run test suite
npm test

# Run tests in watch mode
npm test -- --watch
```

## 🚀 **Deployment**

### **Production Build**
```bash
# Build client for production
cd client
npm run build

# Start production server
cd ../server
npm start
```

### **Environment Variables for Production**
- Update database credentials for production DB
- Set secure JWT_SECRET
- Configure production email service
- Set CLIENT_URL to production domain
- Add production API keys for maps

## 🛠️ **Troubleshooting**

### **Common Issues**

**Database Connection Failed:**
```bash
# Check PostgreSQL service
sudo service postgresql status

# Verify database exists
psql -l | grep eventhub

# Test connection
cd server && node test-db-connection.js
```

**Server Won't Start:**
```bash
# Check if port 5000 is available
lsof -i :5000

# Install missing dependencies
cd server && npm install

# Fix QR code dependency error
cd server && npm install qrcode

# Check environment variables
cat server/.env
```

**Client Build Errors:**
```bash
# Clear cache and reinstall
cd client
rm -rf node_modules package-lock.json
npm install

# Check for syntax errors
npm run build
```

**QR Code Issues:**
```bash
# Install QR code dependency
cd server && npm install qrcode

# Run QR migration
node migrations/add-qr-code-field.js
```

## 📚 **Additional Documentation**

- **[Installation Guide](INSTALLATION-GUIDE.md)** - Detailed setup instructions
- **[Database Setup](DATABASE-SETUP-GUIDE.md)** - Database configuration and migration
- **[Advanced Features](ADVANCED-FEATURES.md)** - Complete feature documentation
- **[QR Code Implementation](QR-CODE-TICKETS-IMPLEMENTATION.md)** - QR ticket system
- **[Maps & Reviews](MAPS-AND-REVIEWS-IMPLEMENTATION.md)** - Location and review features
- **[Venues Management](VENUES-MANAGEMENT-ENHANCEMENT.md)** - Venue administration
- **[Ollama Setup](OLLAMA-SETUP.md)** - AI chatbot configuration

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **React** - Frontend framework
- **Node.js & Express** - Backend framework
- **PostgreSQL** - Database system
- **Tailwind CSS** - Styling framework
- **Ollama** - AI chatbot integration
- **Google Maps** - Maps and location services
- **QR Code Libraries** - Digital ticket generation

## 📞 **Support**

For support and questions:
- Create an issue in the repository
- Check existing documentation files
- Review troubleshooting section

---

**EventHub** - Professional Event Management Made Simple! 🎉✨

Built with ❤️ using modern web technologies for scalable event management.#   t r e k n t i k s  
 