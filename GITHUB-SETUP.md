# 🚀 GitHub Setup Guide - TrekNTiks

## Complete guide to setup TrekNTiks from GitHub

---

## 📋 Prerequisites

Before starting, ensure you have:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
3. **Git** - [Download](https://git-scm.com/)

---

## 🎯 Quick Setup (Automatic)

### Option 1: One-Command Setup

```bash
# Clone repository
git clone <your-repo-url>
cd trekntiks

# Run automatic setup
setup.bat
```

The setup script will:
- ✅ Check prerequisites
- ✅ Install all dependencies
- ✅ Create .env file
- ✅ Setup database
- ✅ Run migrations
- ✅ Display next steps

**Time:** ~5-10 minutes

---

## 🔧 Manual Setup (Step by Step)

### Step 1: Clone Repository

```bash
git clone <your-repo-url>
cd trekntiks
```

### Step 2: Install Dependencies

```bash
# Install all dependencies (root, client, server)
npm run install-all
```

### Step 3: Configure Environment

```bash
# Copy environment template
copy .env.example .env
```

Edit `.env` file:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trekntiks
DB_USER=postgres
DB_PASSWORD=admin          # YOUR PostgreSQL password
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-this
CLIENT_URL=http://localhost:3000
```

### Step 4: Setup Database

```bash
# Create database
psql -U postgres -c "CREATE DATABASE trekntiks;"

# Run setup script
psql -U postgres -d trekntiks -f setup-database.sql

# Run migrations
npm run migrate
```

### Step 5: Start Application

```bash
# Start both frontend and backend
npm run dev
```

### Step 6: Access Application

Open browser and go to:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

---

## 📦 Project Structure

```
trekntiks/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── contexts/         # React contexts
│   │   ├── services/         # API services
│   │   └── App.js
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── config/               # Configuration
│   ├── middleware/           # Express middleware
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   ├── migrations/           # Database migrations
│   └── index.js
│
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── package.json              # Root package.json
├── setup.bat                 # Automatic setup script
├── README.md                 # Main documentation
├── INSTALLATION.md           # Detailed installation guide
├── DEPLOYMENT.md             # Deployment guide
└── CONTRIBUTING.md           # Contribution guidelines
```

---

## 🎮 Default User Accounts

After setup, you can login with:

### Admin Account
- **Email**: `admin@eventhub.com`
- **Password**: `admin123`
- **Access**: Full admin panel, manage all events

### User Account
- **Email**: `user@eventhub.com`
- **Password**: `user123`
- **Access**: Browse events, book tickets

### Organizer Account
- **Email**: `organizer@eventhub.com`
- **Password**: `organizer123`
- **Access**: Create and manage own events

---

## 🧪 Quick Test

### Test 1: Admin Panel
1. Login as admin
2. Go to Admin Panel
3. Create new event with ticket types
4. Verify event appears in list

### Test 2: User Booking
1. Logout and login as user
2. Browse events
3. Select an event
4. Choose ticket type
5. Complete booking

### Test 3: Database Check
```bash
psql -U postgres -d trekntiks
SELECT * FROM bookings ORDER BY created_at DESC LIMIT 1;
\q
```

---

## 📚 Available Scripts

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
```

### Server (Backend)
```bash
cd server
npm start            # Start server
npm run dev          # Start with nodemon
```

---

## 🔍 Verification Checklist

After setup, verify:

- [ ] Node.js installed (`node --version`)
- [ ] PostgreSQL installed (`psql --version`)
- [ ] Repository cloned
- [ ] Dependencies installed (no errors)
- [ ] .env file created and configured
- [ ] Database created
- [ ] Migrations run successfully
- [ ] Server starts without errors (port 5000)
- [ ] Client starts without errors (port 3000)
- [ ] Can access http://localhost:3000
- [ ] Can login with default accounts
- [ ] Can create events
- [ ] Can book tickets

---

## 🐛 Common Issues

### Issue 1: Database Connection Failed

**Error:** `ECONNREFUSED` or `password authentication failed`

**Solution:**
```bash
# Check PostgreSQL is running
pg_isready

# Verify password in .env matches PostgreSQL password
# Test connection
psql -U postgres -d trekntiks
```

### Issue 2: Port Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
```bash
# Kill process on port
npx kill-port 5000
npx kill-port 3000
```

### Issue 3: Module Not Found

**Error:** `Cannot find module 'xyz'`

**Solution:**
```bash
# Reinstall dependencies
npm run install-all
```

### Issue 4: Migration Failed

**Error:** Migration errors

**Solution:**
```bash
# Drop and recreate database
psql -U postgres -c "DROP DATABASE trekntiks;"
psql -U postgres -c "CREATE DATABASE trekntiks;"
npm run setup-db
```

---

## 🎯 Features Included

### ✨ Core Features
- 🎫 Event Management
- 🎟️ Multiple Ticket Types (General, VIP, VVIP)
- 💳 Payment Integration (Card, UPI, Wallet)
- 🌙 Dark Mode Theme
- 🤖 AI Chatbot
- 📱 QR Code Tickets
- 📊 Admin Dashboard
- ⭐ Reviews & Ratings
- 🎁 Coupon System
- 📧 Email Notifications

### 🎭 Ticket Types System
- Create events with multiple ticket types
- Different prices for each type
- Individual availability tracking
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

## 📖 Documentation

### Main Documentation
- **README.md** - Project overview and quick start
- **INSTALLATION.md** - Detailed installation guide
- **DEPLOYMENT.md** - Production deployment guide
- **CONTRIBUTING.md** - Contribution guidelines

### Feature Documentation
- **TICKET-TYPES-COMPLETE-FIX.md** - Ticket types implementation
- **DARK-MODE-THEME-TOGGLE.md** - Dark mode implementation
- **QR-CODE-TICKETS-IMPLEMENTATION.md** - QR code system

### Testing Documentation
- **test-ticket-types-booking.md** - Ticket types testing
- **QUICK-START-TICKET-TYPES.md** - Quick reference

---

## 🚀 Next Steps

After successful setup:

1. **Explore the Application**
   - Browse events
   - Create test events
   - Book tickets
   - Try different features

2. **Customize**
   - Update branding
   - Modify colors
   - Add custom features

3. **Deploy**
   - Follow DEPLOYMENT.md
   - Choose hosting platform
   - Setup production environment

---

## 📞 Support

Need help?

- **Email**: trekntiks@gmail.com
- **Phone**: +91 9428594280
- **GitHub Issues**: Report bugs or request features

---

## 🎉 Success!

If you can:
- ✅ Access http://localhost:3000
- ✅ Login with default accounts
- ✅ Create events
- ✅ Book tickets

**Congratulations! Your setup is complete!** 🎊

---

## 🔄 Keeping Updated

To get latest updates:

```bash
# Pull latest changes
git pull origin main

# Install any new dependencies
npm run install-all

# Run any new migrations
npm run migrate

# Restart application
npm run dev
```

---

## 📝 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- React.js
- Node.js & Express
- PostgreSQL
- Tailwind CSS
- All contributors

---

**Setup Time:** 10-15 minutes
**Difficulty:** Beginner-Friendly
**Status:** Production Ready

**Made with ❤️ by TrekNTiks Team**
