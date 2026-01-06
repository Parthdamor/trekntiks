const { pool } = require('../config/database');

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🎫 Starting ticket types migration...\n');
    
    await client.query('BEGIN');
    
    // 1. Create ticket_types table
    console.log('📋 Creating ticket_types table...');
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
    console.log('✅ ticket_types table created\n');
    
    // 2. Add columns to bookings table
    console.log('📋 Updating bookings table...');
    await client.query(`
      ALTER TABLE bookings 
      ADD COLUMN IF NOT EXISTS ticket_type_id INTEGER REFERENCES ticket_types(id),
      ADD COLUMN IF NOT EXISTS ticket_type_name VARCHAR(100)
    `);
    console.log('✅ Bookings table updated\n');
    
    // 3. Create indexes
    console.log('📋 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_ticket_types_event_id ON ticket_types(event_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_ticket_type_id ON bookings(ticket_type_id);
    `);
    console.log('✅ Indexes created\n');
    
    // 4. Migrate existing events
    console.log('📋 Migrating existing events...');
    const existingEvents = await client.query('SELECT id, price, total_tickets, available_tickets FROM events');
    
    let migratedCount = 0;
    for (const event of existingEvents.rows) {
      // Check if ticket type already exists
      const existing = await client.query(
        'SELECT id FROM ticket_types WHERE event_id = $1',
        [event.id]
      );
      
      if (existing.rows.length === 0) {
        // Create default General ticket type
        const result = await client.query(`
          INSERT INTO ticket_types (
            event_id, name, description, price, total_tickets, 
            available_tickets, color, sort_order, benefits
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
        
        // Update existing bookings
        await client.query(`
          UPDATE bookings 
          SET 
            ticket_type_id = $1,
            ticket_type_name = 'General'
          WHERE event_id = $2 AND ticket_type_id IS NULL
        `, [ticketTypeId, event.id]);
        
        migratedCount++;
      }
    }
    
    console.log(`✅ Migrated ${migratedCount} events\n`);
    
    await client.query('COMMIT');
    
    console.log('🎉 Migration completed successfully!\n');
    console.log('Summary:');
    console.log(`- Total events: ${existingEvents.rows.length}`);
    console.log(`- Migrated events: ${migratedCount}`);
    console.log(`- Already had ticket types: ${existingEvents.rows.length - migratedCount}`);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run migration
runMigration()
  .then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  });
