-- Run this SQL in your PostgreSQL database to add ticket types support

-- Create ticket_types table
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

-- Add ticket_type columns to bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS ticket_type_id INTEGER REFERENCES ticket_types(id),
ADD COLUMN IF NOT EXISTS ticket_type_name VARCHAR(100);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ticket_types_event_id ON ticket_types(event_id);
CREATE INDEX IF NOT EXISTS idx_bookings_ticket_type_id ON bookings(ticket_type_id);

-- Migrate existing events to have default General ticket type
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

-- Update existing bookings to reference General ticket type
UPDATE bookings b
SET 
  ticket_type_id = tt.id,
  ticket_type_name = 'General'
FROM ticket_types tt
WHERE b.event_id = tt.event_id 
  AND tt.name = 'General' 
  AND b.ticket_type_id IS NULL;

-- Success message
SELECT 'Ticket types migration completed successfully!' as status;
