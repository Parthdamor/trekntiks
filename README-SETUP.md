# EventHub Setup Guide

## Prerequisites

1. **Node.js** (v16 or higher)
2. **PostgreSQL** (v12 or higher)
3. **npm** or **yarn**

## Quick Setup

### 1. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (server + client)
npm run install-all
```

### 2. Database Setup

#### Option A: Using existing PostgreSQL installation
1. Make sure PostgreSQL is running
2. Create database:
```sql
CREATE DATABASE eventhub_db;
```

#### Option B: Using the setup script
```bash
# Run the SQL setup script
psql -U postgres -f setup-database.sql
```

### 3. Environment Configuration

The `.env` files are already created with default values. Update them as needed:

#### Server Environment (`server/.env`)
- Update `DB_USER` and `DB_PASSWORD` with your PostgreSQL credentials
- Change `JWT_SECRET` to a secure random string
- Configure optional services (Cloudinary, Email) if needed

#### Client Environment (`client/.env`)
- Usually no changes needed for local development
- Update `REACT_APP_API_URL` if your server runs on a different port

### 4. Database Migration & Seeding
```bash
cd server

# Run database migrations
npm run migrate

# Seed initial data
npm run seed
```

### 5. Start Development Servers
```bash
# Start both server and client (from root directory)
npm run dev

# OR start individually:
# Server only
cd server && npm run dev

# Client only (in another terminal)
cd client && npm start
```

## Default Access

### Application URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

### Default Login Credentials
- **Admin**: admin@eventhub.com / admin123
- **Organizer**: organizer@eventhub.com / organizer123
- **User**: user@eventhub.com / user123

## Environment Variables Reference

### Server (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port | No (default: 5000) |
| NODE_ENV | Environment mode | No (default: development) |
| DB_HOST | PostgreSQL host | Yes |
| DB_PORT | PostgreSQL port | No (default: 5432) |
| DB_NAME | Database name | Yes |
| DB_USER | Database user | Yes |
| DB_PASSWORD | Database password | Yes |
| JWT_SECRET | JWT signing secret | Yes |
| CLOUDINARY_* | Image upload service | No |
| EMAIL_* | Email service config | No |

### Client (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| REACT_APP_API_URL | Backend API URL | Yes |
| REACT_APP_APP_NAME | Application name | No |

## Troubleshooting

### Database Connection Issues
1. Ensure PostgreSQL is running
2. Check database credentials in `server/.env`
3. Verify database exists: `psql -U postgres -l`

### Port Conflicts
- Server default: 5000 (change PORT in server/.env)
- Client default: 3000 (change in client/package.json)

### Migration Errors
```bash
# Reset database (WARNING: This will delete all data)
cd server
node -e "
const { query } = require('./config/database');
query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;')
  .then(() => console.log('Database reset'))
  .catch(console.error);
"

# Re-run migrations
npm run migrate
npm run seed
```

## Production Deployment

### Environment Variables
1. Set `NODE_ENV=production`
2. Use secure `JWT_SECRET`
3. Configure production database
4. Set up SSL certificates
5. Configure CORS origins

### Build Client
```bash
cd client
npm run build
```

### Security Checklist
- [ ] Change default JWT_SECRET
- [ ] Use environment-specific database
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable database SSL

## Features Overview

### 🎯 Core Features
- Event browsing and search
- User authentication (JWT)
- Booking management
- Payment processing ready
- Admin dashboard
- Real-time notifications
- Review system
- Responsive design

### 🤖 Chatbot
- Located in bottom-right corner
- Smart event recommendations
- Booking assistance
- Category-based help

### 👥 User Roles
- **User**: Browse and book events
- **Organizer**: Create and manage events
- **Admin**: Full system management

### 📊 Admin Features
- User management
- Event management
- Booking analytics
- System logs
- Dashboard with metrics

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Event Endpoints
- `GET /api/events` - List events (with filters)
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create event (admin/organizer)
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Booking Endpoints
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - User's bookings
- `PUT /api/bookings/:id/cancel` - Cancel booking

### Admin Endpoints
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/logs` - System logs

## Support

For issues or questions:
1. Check this README
2. Review error logs
3. Check database connection
4. Verify environment variables

Happy coding! 🚀