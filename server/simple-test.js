const { Pool } = require('pg');

// Test with hardcoded values first
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'eventhub_db',
  user: 'postgres',
  password: 'admin', // Hardcoded to test
});

async function testSimple() {
  try {
    console.log('Testing with hardcoded values...');
    const client = await pool.connect();
    console.log('✅ Connection successful!');
    
    const result = await client.query('SELECT NOW()');
    console.log('📅 Current time:', result.rows[0].now);
    
    client.release();
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    await pool.end();
    process.exit(1);
  }
}

testSimple();