const { query } = require('../config/database');

const addQRCodeField = async () => {
  try {
    console.log('🔄 Adding QR code field to bookings table...');

    // Add qr_code field to bookings table
    await query(`
      ALTER TABLE bookings 
      ADD COLUMN IF NOT EXISTS qr_code TEXT
    `);

    console.log('✅ QR code field added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

addQRCodeField();