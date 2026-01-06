# 🎫 Ticket Types Migration - Manual Steps

## Database Password Issue

The automatic migration script cannot connect to your database because of password authentication.

## ✅ SOLUTION: Manual SQL Execution

### Option 1: Using pgAdmin (Recommended)

1. **Open pgAdmin**
2. **Connect to your database** (`eventhub_db`)
3. **Open Query Tool** (Tools > Query Tool)
4. **Open SQL file**: `server/migrations/ticket-types-schema.sql`
5. **Click Execute** (F5)
6. **Verify**: You should see "Migration completed successfully!"

### Option 2: Using Command Line

```bash
# Replace YOUR_PASSWORD with your actual postgres password
psql -U postgres -d eventhub_db -f server/migrations/ticket-types-schema.sql
```

### Option 3: Copy-Paste SQL

**Open your database tool and run this SQL:**

```sql
-- 1. Create ticket_types table
CREATE TABLE IF NOT EXISTS ticket_types (
  id SERIAL PRIMARY KEY,
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  total_tickets INTEGER NOT NULL CHECK (total_tickets >= 0),
  available_tickets INTEGER NOT NULL CHECK (available_tickets >= 0),
  benefits TEXT[],
  color VARCHAR(20) DEFAULT '#6B7280',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_available_tickets CHECK (available_tickets <= total_tickets)
);

-- 2. Update bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS ticket_type_id INTEGER REFERENCES ticket_types(id),
ADD COLUMN IF NOT EXISTS ticket_type_name VARCHAR(100);

-- 3. Create indexes
CREATE INDEX IF NOT EXISTS idx_ticket_types_event_id ON ticket_types(event_id);
CREATE INDEX IF NOT EXISTS idx_bookings_ticket_type_id ON bookings(ticket_type_id);

-- 4. Migrate existing events
INSERT INTO ticket_types (event_id, name, description, price, total_tickets, available_tickets, color, sort_order, benefits)
SELECT 
  id,
  'General',
  'Standard entry ticket with basic access',
  price,
  total_tickets,
  available_tickets,
  '#6B7280',
  1,
  ARRAY['Standard Entry', 'Basic Access']
FROM events
WHERE NOT EXISTS (
  SELECT 1 FROM ticket_types WHERE ticket_types.event_id = events.id
);

-- 5. Update existing bookings
UPDATE bookings b
SET 
  ticket_type_id = tt.id,
  ticket_type_name = 'General'
FROM ticket_types tt
WHERE b.event_id = tt.event_id 
  AND tt.name = 'General' 
  AND b.ticket_type_id IS NULL;

-- 6. Verify
SELECT 'Migration completed successfully!' as status;
SELECT COUNT(*) as total_ticket_types FROM ticket_types;
SELECT COUNT(*) as bookings_with_ticket_type FROM bookings WHERE ticket_type_id IS NOT NULL;
```

## ✅ After Running SQL

### 1. Verify Migration

Run these queries to verify:

```sql
-- Check ticket_types table
SELECT * FROM ticket_types LIMIT 5;

-- Check bookings updated
SELECT id, booking_reference, ticket_type_name FROM bookings LIMIT 5;

-- Count ticket types per event
SELECT 
  e.title,
  COUNT(tt.id) as ticket_types_count
FROM events e
LEFT JOIN ticket_types tt ON e.id = tt.event_id
GROUP BY e.id, e.title;
```

### 2. Restart Server

```bash
# Stop server if running (Ctrl+C)
# Start again
cd server
npm run dev
```

### 3. Test API

Open browser or Postman:

```
GET http://localhost:5000/api/events/1/ticket-types
```

You should see:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "event_id": 1,
      "name": "General",
      "description": "Standard entry ticket with basic access",
      "price": "500.00",
      "total_tickets": 100,
      "available_tickets": 100,
      "benefits": ["Standard Entry", "Basic Access"],
      "color": "#6B7280",
      ...
    }
  ]
}
```

## 🎯 What This Migration Does

1. ✅ Creates `ticket_types` table
2. ✅ Adds ticket type columns to `bookings` table
3. ✅ Creates indexes for performance
4. ✅ Migrates all existing events to have "General" ticket type
5. ✅ Links all existing bookings to "General" ticket type

## 📊 Expected Results

After migration:
- Every event will have at least 1 ticket type ("General")
- All existing bookings will be linked to ticket types
- No data loss
- Backward compatible

## 🐛 Troubleshooting

**Problem: Table already exists**
- Solution: SQL uses `IF NOT EXISTS`, safe to run multiple times

**Problem: Column already exists**
- Solution: SQL uses `ADD COLUMN IF NOT EXISTS`, safe to run

**Problem: No events in database**
- Solution: That's fine, migration will work when you create events

## 🎉 Next Steps

After successful migration:

1. **Test Backend API**
   ```bash
   GET http://localhost:5000/api/events/1/ticket-types
   ```

2. **Create New Ticket Type** (Admin only)
   ```bash
   POST http://localhost:5000/api/events/1/ticket-types
   Headers: Authorization: Bearer YOUR_TOKEN
   Body: {
     "name": "VIP",
     "price": 2000,
     "total_tickets": 50,
     "benefits": ["Priority Entry", "Better Seating"]
   }
   ```

3. **Frontend Integration** (Coming next)
   - Admin panel to manage ticket types
   - User booking flow to select ticket type

## 📝 Files Reference

- SQL File: `server/migrations/ticket-types-schema.sql`
- Complete Guide: `TICKET-TYPES-COMPLETE-GUIDE.md`
- API Documentation: `TICKET-TYPES-FINAL-SUMMARY.md`

---

**Status**: Backend ready, waiting for SQL migration
**Action Required**: Run SQL manually in your database tool
**Time Required**: 2-3 minutes
