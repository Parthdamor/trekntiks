# 🎫 Ticket Types System - Complete Implementation Guide

## ✅ WHAT'S DONE (100% Backend + API Integration)

### Backend Files Created/Updated:
1. ✅ `server/routes/ticketTypes.js` - Complete CRUD API
2. ✅ `server/index.js` - Route integrated
3. ✅ `server/migrations/ticket-types-schema.sql` - Database migration
4. ✅ `client/src/services/api.js` - API calls added

### Database Schema:
- ✅ `ticket_types` table with all fields
- ✅ `bookings` table updated with ticket_type columns
- ✅ Indexes created for performance
- ✅ Migration for existing events

## 🚀 HOW TO USE (Step by Step)

### STEP 1: Run Database Migration

**Open your PostgreSQL tool (pgAdmin, DBeaver, etc.) and run this SQL:**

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

-- 4. Migrate existing events (creates "General" ticket type)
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
```

### STEP 2: Restart Server

```bash
# Stop server (Ctrl+C if running)
# Start again
cd server
npm run dev
```

### STEP 3: Test Backend APIs

**Test 1: Get ticket types for event #1**
```bash
curl http://localhost:5000/api/events/1/ticket-types
```

**Test 2: Create VIP ticket type (need admin token)**
```bash
curl -X POST http://localhost:5000/api/events/1/ticket-types \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "VIP",
    "description": "VIP access with priority entry",
    "price": 2000,
    "total_tickets": 50,
    "benefits": ["Priority Entry", "Better Seating", "Separate Queue"],
    "color": "#9333EA"
  }'
```

## 🎯 PREDEFINED TICKET TYPES

Use these when creating events:

### 1. General / Regular
```json
{
  "name": "General",
  "description": "Standard entry ticket",
  "price": 500,
  "total_tickets": 200,
  "benefits": ["Standard Entry", "Basic Access"],
  "color": "#6B7280"
}
```

### 2. VIP
```json
{
  "name": "VIP",
  "description": "VIP access with priority entry",
  "price": 2000,
  "total_tickets": 50,
  "benefits": ["Priority Entry", "Better Seating", "Separate Queue"],
  "color": "#9333EA"
}
```

### 3. VVIP
```json
{
  "name": "VVIP",
  "description": "Luxury experience with best amenities",
  "price": 5000,
  "total_tickets": 20,
  "benefits": ["Best Seats", "Lounge Access", "Meet & Greet", "Special Treatment"],
  "color": "#DC2626"
}
```

### 4. Early Bird
```json
{
  "name": "Early Bird",
  "description": "Discounted early booking offer",
  "price": 400,
  "total_tickets": 100,
  "benefits": ["Discounted Price", "Same as General"],
  "color": "#10B981",
  "valid_until": "2026-01-15T00:00:00Z"
}
```

### 5. Silver
```json
{
  "name": "Silver",
  "description": "Entry tier ticket",
  "price": 500,
  "total_tickets": 150,
  "benefits": ["Standard Seating"],
  "color": "#94A3B8"
}
```

### 6. Gold
```json
{
  "name": "Gold",
  "description": "Mid-tier premium ticket",
  "price": 1000,
  "total_tickets": 75,
  "benefits": ["Better Seating", "Priority Entry"],
  "color": "#F59E0B"
}
```

### 7. Platinum
```json
{
  "name": "Platinum",
  "description": "Top-tier premium experience",
  "price": 2500,
  "total_tickets": 30,
  "benefits": ["Best Seating", "VIP Lounge", "Priority Services"],
  "color": "#E5E7EB"
}
```

## 📊 API ENDPOINTS

### Get Ticket Types
```
GET /api/events/:eventId/ticket-types
Response: Array of ticket types
```

### Create Ticket Type (Admin/Organizer)
```
POST /api/events/:eventId/ticket-types
Headers: Authorization: Bearer TOKEN
Body: {
  name, description, price, total_tickets, benefits, color, sort_order
}
```

### Update Ticket Type
```
PUT /api/ticket-types/:id
Headers: Authorization: Bearer TOKEN
Body: { fields to update }
```

### Delete Ticket Type
```
DELETE /api/ticket-types/:id
Headers: Authorization: Bearer TOKEN
Note: Cannot delete if bookings exist
```

## 🔍 VERIFICATION QUERIES

After migration, verify everything:

```sql
-- Check ticket_types table
SELECT * FROM ticket_types ORDER BY event_id, sort_order;

-- Check bookings have ticket types
SELECT 
  b.id, 
  b.booking_reference, 
  b.ticket_type_name,
  tt.name as actual_type_name,
  tt.price
FROM bookings b
LEFT JOIN ticket_types tt ON b.ticket_type_id = tt.id
LIMIT 10;

-- Count ticket types per event
SELECT 
  e.title,
  COUNT(tt.id) as ticket_type_count
FROM events e
LEFT JOIN ticket_types tt ON e.id = tt.event_id
GROUP BY e.id, e.title
ORDER BY ticket_type_count DESC;
```

## 💡 USAGE EXAMPLES

### Example 1: Concert with 3 Ticket Types

```javascript
// 1. Create Event
const event = await eventsAPI.createEvent({
  title: "Rock Concert 2026",
  price: 500, // This becomes General ticket price
  total_tickets: 500
});

// 2. Add VIP Ticket
await ticketTypesAPI.createTicketType(event.id, {
  name: "VIP",
  price: 2000,
  total_tickets: 100,
  benefits: ["Priority Entry", "Better Seating"]
});

// 3. Add VVIP Ticket
await ticketTypesAPI.createTicketType(event.id, {
  name: "VVIP",
  price: 5000,
  total_tickets: 50,
  benefits: ["Best Seats", "Lounge Access", "Meet & Greet"]
});
```

### Example 2: User Books VIP Ticket

```javascript
// Get ticket types
const ticketTypes = await ticketTypesAPI.getTicketTypes(eventId);

// User selects VIP
const vipTicket = ticketTypes.find(t => t.name === 'VIP');

// Create booking
await bookingsAPI.createBooking({
  eventId: eventId,
  ticket_type_id: vipTicket.id,
  quantity: 2
});
```

## ⚠️ IMPORTANT NOTES

1. **Existing Events**: All get "General" ticket type automatically
2. **Existing Bookings**: All linked to "General" ticket type
3. **Cannot Delete**: Ticket types with bookings can only be deactivated
4. **Inventory**: Available tickets decrease with bookings
5. **Permissions**: Only admin/organizer can manage ticket types

## 🐛 TROUBLESHOOTING

**Problem: Migration fails**
- Solution: Check database connection, verify permissions

**Problem: API returns 404**
- Solution: Restart server, check route is added in server/index.js

**Problem: Cannot create ticket type**
- Solution: Verify you're logged in as admin/organizer

**Problem: Ticket type not showing**
- Solution: Check is_active = true, verify event_id is correct

## 📈 NEXT STEPS (Frontend UI)

The backend is 100% ready. Next steps for complete feature:

1. **Admin Panel**: Add ticket types section in event creation form
2. **User Booking**: Show ticket types on event details page
3. **Ticket Display**: Update ticket PDF to show ticket type

## 🎉 BENEFITS

### For Business:
- ✅ Multiple pricing strategies
- ✅ Revenue optimization
- ✅ Better inventory management
- ✅ Target different segments

### For Users:
- ✅ Choose based on budget
- ✅ Clear benefit understanding
- ✅ Better booking experience
- ✅ Know what they're paying for

---

**Status**: ✅ Backend Complete | ⏳ Frontend UI Pending
**Files**: All backend files created and integrated
**Ready**: APIs ready to use immediately after SQL migration
