// Verify ticket types migration
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'eventhub_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function verify() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Verifying Ticket Types Migration...\n');
    
    // Check ticket_types table
    const ticketTypes = await client.query(`
      SELECT 
        tt.id,
        tt.event_id,
        e.title as event_title,
        tt.name,
        tt.price,
        tt.total_tickets,
        tt.available_tickets
      FROM ticket_types tt
      JOIN events e ON tt.event_id = e.id
      ORDER BY tt.event_id, tt.sort_order
      LIMIT 10
    `);
    
    console.log('📊 Ticket Types in Database:');
    console.log('═'.repeat(80));
    ticketTypes.rows.forEach(tt => {
      console.log(`Event: ${tt.event_title}`);
      console.log(`  Type: ${tt.name} | Price: ₹${tt.price} | Tickets: ${tt.available_tickets}/${tt.total_tickets}`);
      console.log('');
    });
    
    // Check bookings
    const bookings = await client.query(`
      SELECT 
        b.id,
        b.booking_reference,
        b.ticket_type_name,
        tt.name as actual_type,
        e.title as event_title
      FROM bookings b
      LEFT JOIN ticket_types tt ON b.ticket_type_id = tt.id
      LEFT JOIN events e ON b.event_id = e.id
      LIMIT 5
    `);
    
    console.log('📋 Sample Bookings:');
    console.log('═'.repeat(80));
    bookings.rows.forEach(b => {
      console.log(`Booking: ${b.booking_reference}`);
      console.log(`  Event: ${b.event_title}`);
      console.log(`  Ticket Type: ${b.ticket_type_name || 'N/A'}`);
      console.log('');
    });
    
    // Summary
    const summary = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM ticket_types) as total_ticket_types,
        (SELECT COUNT(*) FROM bookings WHERE ticket_type_id IS NOT NULL) as bookings_with_type,
        (SELECT COUNT(*) FROM bookings) as total_bookings,
        (SELECT COUNT(DISTINCT event_id) FROM ticket_types) as events_with_types
    `);
    
    console.log('📈 Summary:');
    console.log('═'.repeat(80));
    console.log(`Total Ticket Types: ${summary.rows[0].total_ticket_types}`);
    console.log(`Events with Ticket Types: ${summary.rows[0].events_with_types}`);
    console.log(`Total Bookings: ${summary.rows[0].total_bookings}`);
    console.log(`Bookings with Ticket Type: ${summary.rows[0].bookings_with_type}`);
    console.log('');
    
    console.log('✅ Migration verification complete!\n');
    
  } catch (error) {
    console.error('❌ Verification failed:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

verify()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
