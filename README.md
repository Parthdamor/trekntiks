# 🎉 TrekNTiks - Event Management Platform

A complete event management platform with ticket booking, multiple ticket types, dark mode, chatbot, and more.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- Git

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd trekntiks
```

### 2. Install Dependencies
```bash
npm run install-all
```

### 3. Setup Database
```bash
# Create PostgreSQL database
createdb trekntiks

# Run setup script
npm run setup-db
```

### 4. Configure Environment
```bash
# Copy example env file
copy .env.example .env

# Edit .env with your database credentials
```

### 5. Run Application
```bash
# Development mode (runs both client and server)
npm run dev

# OR run separately
npm run server    # Backend on http://localhost:5000
npm run client    # Frontend on http://localhost:3000
```

### 6. Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Admin Panel**: http://localhost:3000/admin

---

## 📦 What's Included

### ✨ Features
- 🎫 **Event Management** - Create, edit, delete events
- 🎟️ **Multiple Ticket Types** - General, VIP, VVIP with different prices
- 💳 **Payment Integration** - Card, UPI, Wallet payments
- 🌙 **Dark Mode** - Beautiful dark theme toggle
- 🤖 **AI Chatbot** - Event search and booking assistance
- 📱 **QR Code Tickets** - Digital tickets with QR codes
- 🎨 **Modern UI** - Tailwind CSS with animations
- 📊 **Admin Dashboard** - Complete event and booking management
- 💰 **Multi-Currency** - Support for ₹ (INR)
- 🎁 **Coupon System** - Discount codes and promotions
- ⭐ **Reviews & Ratings** - User feedback system
- 📧 **Email Notifications** - Booking confirmations
- 🔐 **Authentication** - JWT-based secure auth

### 🎭 Ticket Types System
- Create events with multiple ticket types
- Set different prices for each type
- Individual availability tracking
- Auto-selection of first available type
- Sold-out handling
- Proper price calculations

### 🎨 UI/UX
- Responsive design
- Dark mode support
- Smooth animations
- Loading states
- Error handling
- Toast notifications

---

## 🗄️ Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts (admin, organizer, user)
- `events` - Event information
- `ticket_types` - Multiple ticket types per event
- `bookings` - Ticket bookings with ticket type tracking
- `venues` - Event venues
- `categories` - Event categories
- `coupons` - Discount coupons
- `reviews` - Event reviews

---

## 👥 Default Users

### Admin Account
- **Email**: admin@eventhub.com
- **Password**: admin123
- **Access**: Full admin panel access

### Organizer Account
- **Email**: organizer@eventhub.com
- **Password**: organizer123
- **Access**: Create and manage events

### User Account
- **Email**: user@eventhub.com
- **Password**: user123
- **Access**: Browse and book events

---

## 📁 Project Structure

```
trekntiks/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   └── App.js
│   └── package.json
│
├── server/                # Node.js backend
│   ├── config/           # Configuration files
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── migrations/       # Database migrations
│   └── index.js
│
├── .env.example          # Environment variables template
├── package.json          # Root package.json
└── README.md            # This file
```

---

## 🔧 Configuration

### Environment Variables (.env)

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trekntiks
DB_USER=postgres
DB_PASSWORD=admin

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-here

# Client URL
CLIENT_URL=http://localhost:3000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=TrekNTiks <noreply@trekntiks.com>
```

---

## 🛠️ Available Scripts

### Root Level
```bash
npm run install-all    # Install all dependencies
npm run dev           # Run both client and server
npm run server        # Run backend only
npm run client        # Run frontend only
npm run setup-db      # Setup database
npm run migrate       # Run migrations
```

### Client (Frontend)
```bash
cd client
npm start            # Start development server
npm run build        # Build for production
npm test             # Run tests
```

### Server (Backend)
```bash
cd server
npm start            # Start server
npm run dev          # Start with nodemon
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Main Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

#### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create event (admin/organizer)
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

#### Ticket Types
- `GET /api/ticket-types/:eventId` - Get ticket types for event
- `POST /api/ticket-types/:eventId` - Create ticket type
- `PUT /api/ticket-types/:id` - Update ticket type
- `DELETE /api/ticket-types/:id` - Delete ticket type

#### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking details
- `PUT /api/bookings/:id/cancel` - Cancel booking

---

## 🚀 Deployment

### Production Build

```bash
# Build frontend
cd client
npm run build

# The build folder is ready to deploy
```

### Environment Setup
1. Set `NODE_ENV=production` in .env
2. Update `CLIENT_URL` to your production domain
3. Configure production database
4. Set secure `JWT_SECRET`

### Deployment Platforms
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: Heroku, Railway, DigitalOcean
- **Database**: Heroku Postgres, AWS RDS, DigitalOcean

---

## 🧪 Testing

### Quick Test Flow

1. **Start Application**
   ```bash
   npm run dev
   ```

2. **Login as Admin**
   - Go to http://localhost:3000/login
   - Email: admin@eventhub.com
   - Password: admin123

3. **Create Event**
   - Go to Admin Panel
   - Click "Add New Event"
   - Add ticket types (General, VIP, VVIP)
   - Submit

4. **Book Tickets**
   - Logout and login as user
   - Browse events
   - Select ticket type
   - Complete booking

---

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
pg_isready

# Verify credentials in .env
# Ensure database exists
createdb trekntiks
```

### Port Already in Use
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000
```

### Dependencies Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules client/node_modules server/node_modules
npm run install-all
```

### Migration Errors
```bash
# Reset database and run migrations again
npm run setup-db
```

---

## 📝 Recent Updates

### Latest Features (January 2026)
- ✅ Complete ticket types system implementation
- ✅ Dark mode with theme toggle
- ✅ Email service integration
- ✅ QR code ticket generation
- ✅ Enhanced chatbot
- ✅ Multi-currency support
- ✅ Improved admin panel

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 📞 Contact

**TrekNTiks**
- Email: trekntiks@gmail.com
- Location: Ahmedabad, Gujarat, India
- Phone: +91 9428594280

---

## 🙏 Acknowledgments

- React.js for the frontend framework
- Node.js & Express for the backend
- PostgreSQL for the database
- Tailwind CSS for styling
- All open-source contributors

---

## 🎯 Roadmap

### Upcoming Features
- [ ] Mobile app (React Native)
- [ ] Social media integration
- [ ] Advanced analytics
- [ ] Bulk ticket operations
- [ ] Event recommendations
- [ ] Live event streaming
- [ ] Multi-language support

---

**Made with ❤️ by TrekNTiks Team**
