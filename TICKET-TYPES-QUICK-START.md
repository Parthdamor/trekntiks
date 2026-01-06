# Ticket Types System - Quick Start Guide

## What's New?

Ab aap events ke liye multiple ticket types create kar sakte ho:
- **General** - Normal entry (₹500)
- **VIP** - Better seating (₹2000)
- **VVIP** - Best seats + lounge (₹5000)
- **Early Bird** - Discounted (₹400)
- **Silver/Gold/Platinum** - Tier-based pricing

## Installation Steps

### 1. Run Database Migration

```bash
node server/migrations/add-ticket-types.js
```

Ye migration:
- `ticket_types` table create karega
- `bookings` table me ticket_type columns add karega
- Existing events ko "General" ticket type assign karega

### 2. Restart Server

```bash
npm run server
```

## How It Works

### Admin Panel - Create Event

1. Event details fill karo (title, description, etc.)
2. **Ticket Types Section** me multiple ticket types add karo:
   ```
   Ticket Type: VIP
   Price: ₹2000
   Quantity: 50
   Benefits: Priority Entry, Better Seating
   ```
3. Jitne chahiye utne ticket types add karo
4. Create Event click karo

### User - Book Tickets

1. Event details page pe sab ticket types dikhenge
2. User apni choice ka ticket type select karega
3. Quantity select karega
4. Booking complete hogi

### Ticket Display

Ticket PDF me ticket type show hoga:
```
🎫 VIP TICKET
Event: Rock Concert
Price: ₹2000
Benefits: Priority Entry, Better Seating
```

## Predefined Ticket Types

System me ye ticket types available hain:

### 1. General / Regular
- **Color**: Gray (#6B7280)
- **Use**: Standard entry
- **Benefits**: Basic access

### 2. VIP
- **Color**: Purple (#9333EA)
- **Use**: Premium experience
- **Benefits**: Priority entry, better seating, separate queue

### 3. VVIP
- **Color**: Red (#DC2626)
- **Use**: Luxury experience
- **Benefits**: Best seats, lounge access, special treatment, meet & greet

### 4. Early Bird
- **Color**: Green (#10B981)
- **Use**: Discounted early booking
- **Benefits**: Discounted price, same as General
- **Note**: Set valid_from and valid_until dates

### 5. Silver
- **Color**: Silver (#94A3B8)
- **Use**: Entry tier
- **Benefits**: Standard seating

### 6. Gold
- **Color**: Gold (#F59E0B)
- **Use**: Mid tier
- **Benefits**: Better seating, priority entry

### 7. Platinum
- **Color**: Platinum (#E5E7EB)
- **Use**: Top tier
- **Benefits**: Best seating, VIP lounge, priority services

## API Endpoints

### Get Ticket Types for Event
```
GET /api/events/:eventId/ticket-types
```

### Create Ticket Type (Admin/Organizer)
```
POST /api/events/:eventId/ticket-types
Body: {
  name: "VIP",
  description: "VIP access with priority entry",
  price: 2000,
  total_tickets: 50,
  benefits: ["Priority Entry", "Better Seating"]
}
```

### Update Ticket Type
```
PUT /api/ticket-types/:id
```

### Delete Ticket Type
```
DELETE /api/ticket-types/:id
```

### Book with Ticket Type
```
POST /api/bookings
Body: {
  eventId: 1,
  ticket_type_id: 2,  // NEW
  quantity: 2
}
```

## Database Schema

### ticket_types Table
```sql
id                  SERIAL PRIMARY KEY
event_id            INTEGER (FK to events)
name                VARCHAR(100)
description         TEXT
price               DECIMAL(10, 2)
total_tickets       INTEGER
available_tickets   INTEGER
benefits            TEXT[]
color               VARCHAR(20)
sort_order          INTEGER
is_active           BOOLEAN
valid_from          TIMESTAMP
valid_until         TIMESTAMP
created_at          TIMESTAMP
updated_at          TIMESTAMP
```

### bookings Table (Updated)
```sql
-- New columns:
ticket_type_id      INTEGER (FK to ticket_types)
ticket_type_name    VARCHAR(100)
```

## Migration for Existing Data

Existing events automatically get:
- One "General" ticket type
- Same price as event.price
- Same quantity as event.total_tickets
- All existing bookings linked to this General ticket

## Next Implementation Steps

✅ Database migration created
⏳ Backend API routes (in progress)
⏳ Admin UI for ticket types
⏳ User booking flow update
⏳ Ticket PDF update

## Testing

After migration, test:
1. Create new event with multiple ticket types
2. Book tickets with different types
3. Check ticket PDF shows correct type
4. Verify inventory management works

## Rollback (if needed)

```sql
DROP TABLE IF EXISTS ticket_types CASCADE;
ALTER TABLE bookings DROP COLUMN IF EXISTS ticket_type_id;
ALTER TABLE bookings DROP COLUMN IF EXISTS ticket_type_name;
```

## Support

Agar koi issue ho toh:
1. Check migration logs
2. Verify database connection
3. Check existing events have ticket types
4. Test with new event first
