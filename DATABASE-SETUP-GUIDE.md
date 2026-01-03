# Database Setup Guide - Fresh Installation

## તમે database delete કર્યું છે, તો હવે આ steps follow કરો:

### Step 1: Database Connection Test
```bash
cd server
npm run check
```
અથવા
```bash
cd server
node test-db-connection.js
```

### Step 2: Run Migrations (Tables Create કરવા માટે)
```bash
cd server
npm run migrate
```
અથવા
```bash
cd server
node migrations/migrate.js
```

### Step 3: Seed Data (Sample Data Add કરવા માટે)
```bash
cd server
npm run seed
```
અથવા
```bash
cd server
node seeds/seed.js
```

### Step 4: Start Server
```bash
cd server
npm run dev
```

## Expected Output:

### Migration Success:
```
🔄 Starting database migration...
✅ Users table created
✅ Categories table created
✅ Venues table created
✅ Events table created
✅ Bookings table created
✅ Reviews table created
✅ Coupons table created
✅ Social tables created
✅ Admin logs table created
🎉 Database migration completed successfully!
```

### Seed Success:
```
🌱 Starting database seeding...
✅ Categories seeded
✅ Venues seeded
✅ Admin user created
✅ Sample events created
🎉 Database seeding completed successfully!
```

## Troubleshooting:

### If Connection Fails:
1. **Check PostgreSQL is running**
2. **Verify database name**: `eventhub_db`
3. **Check credentials** in `server/.env`

### If Migration Fails:
1. **Drop and recreate database**:
   ```sql
   DROP DATABASE IF EXISTS eventhub_db;
   CREATE DATABASE eventhub_db;
   ```
2. **Run migration again**

### If Seed Fails:
1. **Check if tables exist**
2. **Run migration first**
3. **Check for duplicate data errors**

## Database Structure:

### Tables Created:
- `users` - User accounts (admin, organizer, user)
- `categories` - Event categories (Music, Sports, etc.)
- `venues` - Event venues/locations
- `events` - Main events table
- `bookings` - Ticket bookings
- `reviews` - Event reviews
- `coupons` - Discount coupons
- `social_follows` - User follows
- `social_wishlist` - User wishlist
- `admin_logs` - Admin activity logs

### Sample Data Included:
- **Categories**: Music & Concerts, Sports & Games, Comedy & Standup, etc.
- **Venues**: Madison Square Garden, Comedy Club, etc.
- **Admin User**: admin@eventhub.com / admin123
- **Sample Events**: Various events in different categories

## Quick Commands:

### All in One Setup:
```bash
cd server
npm run migrate && npm run seed && npm run dev
```

### Reset Everything:
```bash
# In PostgreSQL
DROP DATABASE eventhub_db;
CREATE DATABASE eventhub_db;

# Then run
cd server
npm run migrate && npm run seed
```

આ બધા steps complete કર્યા પછી તમારું database fresh setup થઈ જશે અને બધા features કામ કરશે!