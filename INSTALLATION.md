# 📦 TrekNTiks - Complete Installation Guide

## 🎯 Step-by-Step Installation

### Step 1: Prerequisites

#### Install Node.js
1. Download from https://nodejs.org/
2. Install LTS version (v14 or higher)
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

#### Install PostgreSQL
1. Download from https://www.postgresql.org/download/
2. Install PostgreSQL 12 or higher
3. Remember your password (default user: postgres)
4. Verify installation:
   ```bash
   psql --version
   ```

#### Install Git
1. Download from https://git-scm.com/
2. Install with default settings
3. Verify installation:
   ```bash
   git --version
   ```

---

### Step 2: Clone Repository

```bash
# Clone the repository
git clone <your-repo-url>

# Navigate to project folder
cd trekntiks
```

---

### Step 3: Install Dependencies

```bash
# Install all dependencies (root, client, server)
npm run install-all
```

This will install:
- Root dependencies (concurrently)
- Client dependencies (React, Tailwind, etc.)
- Server dependencies (Express, PostgreSQL, etc.)

**Wait for installation to complete (may take 2-5 minutes)**

---

### Step 4: Setup Database

#### Option A: Automatic Setup (Recommended)

```bash
# This will create database and run all migrations
npm run setup-db
```

#### Option B: Manual Setup

1. **Create Database**
   ```bash
   # Open PostgreSQL command line
   psql -U postgres
   
   # Create database
   CREATE DATABASE trekntiks;
   
   # Exit
   \q
   ```

2. **Run Setup Script**
   ```bash
   psql -U postgres -d trekntiks -f setup-database.sql
   ```

3. **Run Migrations**
   ```bash
   npm run migrate
   ```

---

### Step 5: Configure Environment

1. **Copy Environment File**
   ```bash
   copy .env.example .env
   ```

2. **Edit .env File**
   Open `.env` in text editor and update:
   
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=trekntiks
   DB_USER=postgres
   DB_PASSWORD=admin          # YOUR PostgreSQL password
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # JWT Secret (change this!)
   JWT_SECRET=your-super-secret-key-change-this-in-production
   
   # Client URL
   CLIENT_URL=http://localhost:3000
   
   # Email Configuration (Optional - for email notifications)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   EMAIL_FROM=TrekNTiks <noreply@trekntiks.com>
   ```

---

### Step 6: Start Application

#### Option A: Run Both (Recommended for Development)
```bash
npm run dev
```

This starts:
- Backend server on http://localhost:5000
- Frontend client on http://localhost:3000

#### Option B: Run Separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

---

### Step 7: Access Application

1. **Open Browser**
   - Go to: http://localhost:3000

2. **Login with Default Accounts**

   **Admin Account:**
   - Email: `admin@eventhub.com`
   - Password: `admin123`
   - Access: Full admin panel

   **User Account:**
   - Email: `user@eventhub.com`
   - Password: `user123`
   - Access: Browse and book events

   **Organizer Account:**
   - Email: `organizer@eventhub.com`
   - Password: `organizer123`
   - Access: Create and manage events

---

## 🎉 Quick Test

### Test 1: Admin Panel
1. Login as admin
2. Go to Admin Panel
3. Click "Add New Event"
4. Fill details and add ticket types
5. Create event

### Test 2: User Booking
1. Logout and login as user
2. Browse events
3. Click on an event
4. Select ticket type
5. Book tickets
6. Complete payment

### Test 3: Database Verification
```bash
# Connect to database
psql -U postgres -d trekntiks

# Check recent booking
SELECT booking_reference, ticket_type_name FROM bookings ORDER BY created_at DESC LIMIT 1;

# Exit
\q
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Database Connection Failed

**Error:** `ECONNREFUSED` or `password authentication failed`

**Solution:**
1. Check PostgreSQL is running:
   ```bash
   # Windows
   services.msc
   # Look for "postgresql" service
   
   # Or check with:
   pg_isready
   ```

2. Verify credentials in `.env` file
3. Test connection:
   ```bash
   psql -U postgres -d trekntiks
   ```

---

### Issue 2: Port Already in Use

**Error:** `Port 5000 is already in use` or `Port 3000 is already in use`

**Solution:**
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000

# Or manually find and kill
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

---

### Issue 3: Module Not Found

**Error:** `Cannot find module 'xyz'`

**Solution:**
```bash
# Clear all node_modules
rmdir /s /q node_modules
rmdir /s /q client\node_modules
rmdir /s /q server\node_modules

# Reinstall
npm run install-all
```

---

### Issue 4: Database Tables Not Created

**Error:** `relation "users" does not exist`

**Solution:**
```bash
# Run setup script again
npm run setup-db

# Or manually
psql -U postgres -d trekntiks -f setup-database.sql
```

---

### Issue 5: React App Won't Start

**Error:** Various React errors

**Solution:**
```bash
# Clear React cache
cd client
rmdir /s /q node_modules
del package-lock.json
npm install
npm start
```

---

## 🔧 Advanced Configuration

### Custom Port Configuration

**Backend Port:**
Edit `server/.env`:
```env
PORT=8000
```

**Frontend Port:**
Edit `client/package.json`:
```json
"scripts": {
  "start": "set PORT=4000 && react-scripts start"
}
```

---

### Production Build

```bash
# Build frontend for production
cd client
npm run build

# The build folder contains optimized production files
# Deploy the build folder to your hosting service
```

---

### Database Backup

```bash
# Backup database
pg_dump -U postgres trekntiks > backup.sql

# Restore database
psql -U postgres trekntiks < backup.sql
```

---

## 📊 Verify Installation

### Checklist

- [ ] Node.js installed (v14+)
- [ ] PostgreSQL installed (v12+)
- [ ] Git installed
- [ ] Repository cloned
- [ ] Dependencies installed
- [ ] Database created
- [ ] Migrations run
- [ ] .env file configured
- [ ] Server starts without errors
- [ ] Client starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can login with default accounts
- [ ] Can create events
- [ ] Can book tickets

---

## 🎯 Next Steps

After successful installation:

1. **Explore Features**
   - Browse events
   - Create test events
   - Book tickets
   - Try different ticket types

2. **Customize**
   - Update branding
   - Modify colors
   - Add custom features

3. **Deploy**
   - Choose hosting platform
   - Setup production database
   - Deploy application

---

## 📞 Need Help?

If you encounter issues:

1. Check this guide again
2. Review error messages carefully
3. Check console logs (browser and terminal)
4. Verify all prerequisites are installed
5. Ensure database is running

**Contact:**
- Email: trekntiks@gmail.com
- Phone: +91 9428594280

---

## 🎊 Success!

If you can see the application running and can login, **congratulations!** 🎉

Your TrekNTiks installation is complete and ready to use!

---

**Installation Time:** ~15-30 minutes
**Difficulty:** Beginner-Friendly
**Support:** Available
