const { Pool } = require('pg');
require('dotenv').config();

async function testConnection() {
  console.log('🔍 Testing database connection...');
  console.log('Configuration:');
  console.log(`Host: ${process.env.DB_HOST}`);
  console.log(`Port: ${process.env.DB_PORT}`);
  console.log(`Database: ${process.env.DB_NAME}`);
  console.log(`User: ${process.env.DB_USER}`);
  console.log(`Password: ${process.env.DB_PASSWORD ? '[SET]' : '[NOT SET]'}`);

  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'eventhub_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD ? String(process.env.DB_PASSWORD).replace(/['"]/g, '') : '',
    ssl: false,
  });

  try {
    const client = await pool.connect();
    console.log('✅ Database connection successful!');
    
    const result = await client.query('SELECT version()');
    console.log('📊 PostgreSQL version:', result.rows[0].version);
    
    client.release();
    await pool.end();
    
    console.log('🎉 Ready to run migrations!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('password')) {
      console.log('\n💡 Password issues? Try these solutions:');
      console.log('1. Check your PostgreSQL password');
      console.log('2. Update DB_PASSWORD in server/.env');
      console.log('3. Try without quotes: DB_PASSWORD=yourpassword');
      console.log('4. Or with quotes: DB_PASSWORD="yourpassword"');
    }
    
    if (error.message.includes('database') && error.message.includes('does not exist')) {
      console.log('\n💡 Database does not exist? Create it:');
      console.log('1. Connect to PostgreSQL: psql -U postgres');
      console.log('2. Create database: CREATE DATABASE eventhub_db;');
      console.log('3. Grant permissions: GRANT ALL PRIVILEGES ON DATABASE eventhub_db TO postgres;');
    }
    
    if (error.message.includes('connection refused')) {
      console.log('\n💡 Connection refused? Check:');
      console.log('1. Is PostgreSQL running?');
      console.log('2. Is it running on port 5432?');
      console.log('3. Check host and port in server/.env');
    }
    
    await pool.end();
    process.exit(1);
  }
}

testConnection();