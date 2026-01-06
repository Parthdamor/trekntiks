// Simple migration runner using existing database config
const fs = require('fs');
const path = require('path');

// Read database config from .env
require('dotenv').config();

const { Pool } = require('pg');

// Create pool with environment variables
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'eventhub_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function runMigration() {
  console.log('🎫 Starting Ticket Types Migration...\n');
  console.log('Database Config:');
  console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`  Port: ${process.env.DB_PORT || 5432}`);
  console.log(`  Database: ${process.env.DB_NAME || 'eventhub_db'}`);
  console.log(`  User: ${process.env.DB_USER || 'postgres'}`);
  console.log('');

  const client = await pool.connect();
  
  try {
    // Read SQL file
    const sqlPath = path.join(__dirname, 'migrations', 'ticket-types-schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📋 Executing SQL migration...\n');
    
    // Execute SQL
    await client.query(sql);
    
    console.log('✅ Migration completed successfully!\n');
    
    // Verify
    const result = await client.query('SELECT COUNT(*) as count FROM ticket_types');
    console.log(`📊 Total ticket types in database: ${result.rows[0].count}\n`);
    
    console.log('🎉 All done! Next steps:');
    console.log('1. Restart your server');
    console.log('2. Test API: GET http://localhost:5000/api/events/1/ticket-types\n');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nPlease check:');
    console.error('1. Database credentials in .env file');
    console.error('2. Database is running');
    console.error('3. You have CREATE TABLE permissions\n');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migration
runMigration()
  .then(() => {
    console.log('✅ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  });
