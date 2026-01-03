# EventHub Installation Guide

## 🚀 Quick Start

### 1. Install Dependencies

**Server Dependencies:**
```bash
cd server
npm install
```

**Client Dependencies:**
```bash
cd client
npm install
```

### 2. Database Setup

Make sure PostgreSQL is running and create the database:
```sql
CREATE DATABASE eventhub;
```

Update `server/.env` with your database credentials:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eventhub
DB_USER=your_username
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key
```

### 3. Run Migrations
```bash
cd server
npm run migrate
```

### 4. Seed Database (Optional)
```bash
cd server
npm run seed
```

### 5. Start the Application

**Start Server (Terminal 1):**
```bash
cd server
npm run dev
```

**Start Client (Terminal 2):**
```bash
cd client
npm start
```

## 📧 Email Configuration (Optional)

To enable real email notifications, install nodemailer and configure:

```bash
cd server
npm install nodemailer
```

Add to `server/.env`:
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
CLIENT_URL=http://localhost:3000
```

## 🤖 AI Chatbot Setup (Optional)

Follow the instructions in `OLLAMA-SETUP.md` to set up the AI chatbot.

## 🎯 Default Login Credentials

- **Admin**: admin@eventhub.com / admin123
- **Organizer**: organizer@eventhub.com / organizer123
- **User**: user@eventhub.com / user123

## 🌐 Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **AI Status**: http://localhost:5000/api/chatbot/ai-status

## ✅ Features Available

All advanced features are now implemented:
- ✅ Email Notifications (Mock mode by default)
- ✅ Reviews & Ratings System
- ✅ Discount & Coupon System
- ✅ Social Features (Wishlist, Follow, Share)
- ✅ Enhanced Search & Filtering
- ✅ Analytics & Insights
- ✅ AI-Powered Chatbot
- ✅ Payment System with PDF Tickets
- ✅ Admin & Organizer Panels

## 🛠 Troubleshooting

**Server won't start:**
- Check if PostgreSQL is running
- Verify database credentials in `.env`
- Run `npm install` in server directory

**Client won't start:**
- Run `npm install` in client directory
- Check if server is running on port 5000

**Database errors:**
- Run migrations: `npm run migrate`
- Check database connection: `node test-db-connection.js`

**Email not working:**
- Install nodemailer: `npm install nodemailer`
- Configure email settings in `.env`
- Currently runs in mock mode (logs to console)

## 🎉 You're Ready!

Your EventHub application is now ready with all advanced features! 🚀