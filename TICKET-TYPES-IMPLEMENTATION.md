# Ticket Types System Implementation

## Current System
- Events table has single `price` field
- All tickets same price
- No ticket categories/tiers

## Required System
Multiple ticket types per event with different prices and benefits:

### Ticket Types
1. **General/Regular** - Normal entry, basic access
2. **VIP** - Better seating, priority access, separate entry
3. **VVIP** - Best seats, lounge access, special treatment
4. **Early Bird** - Discounted price, limited time
5. **Silver/Gold/Platinum** - Tier-based pricing with increasing benefits

## Implementation Plan

### 1. Database Changes

#### Create `ticket_types` table:
```sql
CREATE TABLE ticket_types (
  id SERIAL PRIMARY KEY,
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL, -- 'General', 'VIP', 'VVIP', 'Early Bird', 'Silver', 'Gold', 'Platinum'
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  total_tickets INTEGER NOT NULL,
  available_tickets INTEGER NOT NULL,
  benefits TEXT[], -- Array of benefits like ['Priority Entry', 'Lounge Access']
  color VARCHAR(20), -- For UI display
  sort_order INTEGER DEFAULT 0, -- Display order
  is_active BOOLEAN DEFAULT true,
  valid_from TIMESTAMP, -- For Early Bird
  valid_until TIMESTAMP, -- For Early Bird
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Update `bookings` table:
```sql
ALTER TABLE bookings ADD COLUMN ticket_type_id INTEGER REFERENCES ticket_types(id);
ALTER TABLE bookings ADD COLUMN ticket_type_name VARCHAR(100); -- Store name for history
```

### 2. Backend Changes

#### API Endpoints:
- `POST /api/events/:id/ticket-types` - Create ticket type (Admin/Organizer)
- `GET /api/events/:id/ticket-types` - Get all ticket types for event
- `PUT /api/ticket-types/:id` - Update ticket type
- `DELETE /api/ticket-types/:id` - Delete ticket type
- `POST /api/bookings` - Modified to accept ticket_type_id

#### Event Creation Flow:
1. Admin creates event
2. Admin adds ticket types (can add multiple)
3. Each ticket type has own price, quantity, benefits

### 3. Frontend Changes

#### Admin Panel:
- Event creation form: Add ticket types section
- Ticket type form fields:
  - Name (dropdown: General, VIP, VVIP, Early Bird, Silver, Gold, Platinum)
  - Description
  - Price
  - Total tickets
  - Benefits (multi-input)
  - Valid dates (for Early Bird)
- Display all ticket types in event details

#### User Booking Flow:
- Event details page: Show all available ticket types
- Ticket selection: User selects ticket type
- Display benefits for each type
- Show price comparison
- Booking confirmation shows ticket type

### 4. UI Design

#### Ticket Type Cards:
```
┌─────────────────────────┐
│ 🎫 VIP TICKET          │
│ ₹2,500                  │
│                         │
│ ✓ Priority Entry        │
│ ✓ Better Seating        │
│ ✓ Separate Queue        │
│                         │
│ 50 tickets left         │
│ [Select VIP]            │
└─────────────────────────┘
```

#### Color Coding:
- General: Gray/Blue
- VIP: Purple/Gold
- VVIP: Red/Diamond
- Early Bird: Green
- Silver: Silver
- Gold: Gold
- Platinum: Platinum

## Migration Strategy

### For Existing Events:
1. Create default "General" ticket type
2. Copy price from events.price
3. Copy total_tickets and available_tickets
4. Update existing bookings to reference this ticket type

### SQL Migration:
```sql
-- Add ticket_type_id to bookings
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS ticket_type_id INTEGER;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS ticket_type_name VARCHAR(100);

-- Create ticket_types table
-- (SQL from above)

-- Migrate existing events to have default General ticket
INSERT INTO ticket_types (event_id, name, description, price, total_tickets, available_tickets, color, sort_order)
SELECT 
  id,
  'General',
  'Standard entry ticket',
  price,
  total_tickets,
  available_tickets,
  '#6B7280',
  1
FROM events;

-- Update existing bookings
UPDATE bookings b
SET 
  ticket_type_id = tt.id,
  ticket_type_name = 'General'
FROM ticket_types tt
WHERE b.event_id = tt.event_id AND tt.name = 'General';
```

## Benefits

### For Admin/Organizer:
- Flexible pricing strategy
- Target different audience segments
- Maximize revenue
- Clear ticket inventory management

### For Users:
- Choose ticket based on budget
- Clear understanding of benefits
- Better booking experience
- Know what they're paying for

## Next Steps

1. Create migration file
2. Create ticket_types API routes
3. Update events API to include ticket types
4. Update booking API to handle ticket types
5. Create admin UI for ticket type management
6. Update user booking flow
7. Update ticket PDF to show ticket type
8. Test complete flow

## Files to Modify

### Backend:
- `server/migrations/add-ticket-types.js` (new)
- `server/routes/events.js` (update)
- `server/routes/bookings.js` (update)
- `server/routes/ticketTypes.js` (new)

### Frontend:
- `client/src/pages/Admin/CreateEvent.js` (update)
- `client/src/pages/EventDetails.js` (update)
- `client/src/components/TicketTypeSelector.js` (new)
- `client/src/services/ticketService.js` (update)
