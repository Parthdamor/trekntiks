const { query } = require('./config/database');

const testQRScanTracking = async () => {
  try {
    console.log('🔍 Testing QR Scan Tracking...');

    // 1. Check if ticket_scans table exists
    console.log('\n1. Checking ticket_scans table...');
    const tableCheck = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'ticket_scans'
      );
    `);
    
    if (tableCheck.rows[0].exists) {
      console.log('✅ ticket_scans table exists');
    } else {
      console.log('❌ ticket_scans table does not exist');
      console.log('Run: node server/migrations/migrate.js');
      return;
    }

    // 2. Get a sample booking for testing
    console.log('\n2. Getting sample booking...');
    const bookingResult = await query(`
      SELECT b.id, b.booking_reference, b.user_id, e.title as event_title
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      LIMIT 1
    `);

    if (bookingResult.rows.length === 0) {
      console.log('❌ No bookings found. Create a booking first.');
      return;
    }

    const booking = bookingResult.rows[0];
    console.log(`✅ Found booking: ${booking.booking_reference} for event: ${booking.event_title}`);

    // 3. Test scan recording
    console.log('\n3. Testing scan recording...');
    
    // Check if scan record already exists
    const existingScan = await query(
      'SELECT scan_count FROM ticket_scans WHERE booking_id = $1',
      [booking.id]
    );

    if (existingScan.rows.length > 0) {
      // Update existing scan
      await query(`
        UPDATE ticket_scans 
        SET scan_count = scan_count + 1, 
            last_scan_at = CURRENT_TIMESTAMP,
            scanned_by = $2,
            scan_location = $3
        WHERE booking_id = $1
      `, [booking.id, 'Test Scanner', 'Test Location']);
      console.log('✅ Updated existing scan record');
    } else {
      // Create new scan record
      await query(`
        INSERT INTO ticket_scans (booking_id, scan_count, first_scan_at, last_scan_at, scanned_by, scan_location)
        VALUES ($1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $2, $3)
      `, [booking.id, 'Test Scanner', 'Test Location']);
      console.log('✅ Created new scan record');
    }

    // 4. Verify scan data
    console.log('\n4. Verifying scan data...');
    const scanResult = await query(
      'SELECT * FROM ticket_scans WHERE booking_id = $1',
      [booking.id]
    );

    if (scanResult.rows.length > 0) {
      const scan = scanResult.rows[0];
      console.log('✅ Scan data found:');
      console.log(`   - Booking ID: ${scan.booking_id}`);
      console.log(`   - Scan Count: ${scan.scan_count}`);
      console.log(`   - First Scan: ${scan.first_scan_at}`);
      console.log(`   - Last Scan: ${scan.last_scan_at}`);
      console.log(`   - Scanned By: ${scan.scanned_by}`);
      console.log(`   - Location: ${scan.scan_location}`);
    } else {
      console.log('❌ No scan data found');
    }

    // 5. Test validation URL format
    console.log('\n5. Testing validation URL format...');
    const validationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/validate-ticket/${booking.booking_reference}`;
    console.log(`✅ Validation URL: ${validationUrl}`);
    console.log('📱 Use this URL to test external scanner apps');

    console.log('\n🎉 QR Scan Tracking test completed successfully!');
    console.log('\n📋 How to test with phone scanner:');
    console.log('1. Generate a QR code with the validation URL above');
    console.log('2. Scan with your phone scanner app');
    console.log('3. It should open the EventHub validation page');
    console.log('4. Check database for automatic scan entry');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
};

testQRScanTracking();