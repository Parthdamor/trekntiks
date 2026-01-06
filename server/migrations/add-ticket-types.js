const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'eventhub_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function addTicketTypes() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('🎫 Creating ticket_types table...');
    
    // Create ticket_types table
    await client.query(`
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
      )
    `);
    
    console.log('✅ ticket_types table created');
    
    // Add ticket_type columns to bookings table
    console.log('🎫 Adding ticket type columns to bookings table...');
    
    await client.query(`
      ALTER TABLE bookings 
      ADD COLUMN IF NOT EXISTS ticket_type_id INTEGER REFERENCES ticket_types(id),
      ADD COLUMN IF NOT EXISTS ticket_type_name VARCHAR(100)
    `);
    
    console.log('✅ Bookings table updated');
    
    // Migrate existing events to have default General ticket type
    console.log('🎫 Migrating existing events...');
    
    const existingEvents = await client.query('SELECT id, price, total_tickets, available_tickets FROM events');
    
    for (const event of existingEvents.rows) {
      // Create default General ticket type for each event
      const result = await client.query(`
        INSERT INTO ticket_types (
          event_id, 
          name, 
          description, 
          price, 
          total_tickets, 
          available_tickets, 
          color, 
          sort_order,
          benefits
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `, [
        event.id,
        'General',
        'Standard entry ticket with basic access',
        event.price,
        event.total_tickets,
        event.available_tickets,
        '#6B7280',
        1,
        ['Standard Entry', 'Basic Access']
      ]);
      
      const ticketTypeId = result.rows[0].id;
      
      // Update existing bookings for this event
      await client.query(`
        UPDATE bookings 
        SET 
          ticket_type_id = $1,
          ticket_type_name = 'General'
        WHERE event_id = $2 AND ticket_type_id IS NULL
      `, [ticketTypeId, event.id]);
    }
    
    console.log(`✅ Migrated ${existingEvents.rows.length} existing events`);
    
    // Create index for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_ticket_types_event_id ON ticket_types(event_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_ticket_type_id ON bookings(ticket_type_id);
    `);
    
    console.log('✅ Indexes created');
    
    await client.query('COMMIT');
    
    console.log('\n🎉 Ticket types migration completed successfully!\n');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migration
addTicketTypes()
  .then(() => {
    console.log('✅ All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
