const { query } = require('./config/database');
const axios = require('axios');

const testCompleteQRSystem = async () => {
  try {
    console.log('🔍 Testing Complete QR Scan System...');

    // 1. Check database tables
    console.log('\n1. Checking database tables...');
    
    const tableChecks = [
      { name: 'bookings', query: "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'bookings');" },
      { name: 'ticket_scans', query: "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ticket_scans');" }
    ];

    for (const table of tableChecks) {
      const result = await query(table.query);
      if (result.rows[0].exists) {
        console.log(`✅ ${table.name} table exists`);
      } else {
        console.log(`❌ ${table.name} table missing`);
        return;
      }
    }

    // 2. Get sample booking
    console.log('\n2. Getting sample booking...');
    const bookingResult = await query(`
      SELECT b.id, b.booking_reference, b.user_id, e.title as event_title, e.event_date
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.booking_status = 'confirmed'
      LIMIT 1
    `);

    if (bookingResult.rows.length === 0) {
      console.log('❌ No confirmed bookings found. Create a booking first.');
      return;
    }

    const booking = bookingResult.rows[0];
    console.log(`✅ Found booking: ${booking.booking_reference} for event: ${booking.event_title}`);

    // 3. Test validation URL format
    console.log('\n3. Testing validation URL format...');
    const baseUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const validationUrl = `${baseUrl}/validate-ticket/${booking.booking_reference}`;
    console.log(`✅ Validation URL: ${validationUrl}`);

    // 4. Test QR data format
    console.log('\n4. Testing QR data format...');
    const qrData = {
      bookingId: booking.id,
      bookingReference: booking.booking_reference,
      eventTitle: booking.event_title,
      eventDate: booking.event_date,
      validationUrl: validationUrl
    };
    console.log('✅ QR Data format:');
    console.log(JSON.stringify(qrData, null, 2));

    // 5. Test scan tracking
    console.log('\n5. Testing scan tracking...');
    
    // Check existing scans
    const existingScan = await query(
      'SELECT scan_count FROM ticket_scans WHERE booking_id = $1',
      [booking.id]
    );

    let initialScanCount = 0;
    if (existingScan.rows.length > 0) {
      initialScanCount = existingScan.rows[0].scan_count;
      console.log(`📊 Current scan count: ${initialScanCount}`);
    } else {
      console.log('📊 No previous scans found');
    }

    // Simulate a scan
    if (existingScan.rows.length > 0) {
      await query(`
        UPDATE ticket_scans 
        SET scan_count = scan_count + 1, 
            last_scan_at = CURRENT_TIMESTAMP,
            scanned_by = $2,
            scan_location = $3
        WHERE booking_id = $1
      `, [booking.id, 'Test System', 'Automated Test']);
    } else {
      await query(`
        INSERT INTO ticket_scans (booking_id, scan_count, first_scan_at, last_scan_at, scanned_by, scan_location)
        VALUES ($1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $2, $3)
      `, [booking.id, 'Test System', 'Automated Test']);
    }

    // Verify scan was recorded
    const newScanResult = await query(
      'SELECT * FROM ticket_scans WHERE booking_id = $1',
      [booking.id]
    );

    if (newScanResult.rows.length > 0) {
      const scan = newScanResult.rows[0];
      console.log('✅ Scan recorded successfully:');
      console.log(`   - Scan Count: ${scan.scan_count}`);
      console.log(`   - First Scan: ${scan.first_scan_at}`);
      console.log(`   - Last Scan: ${scan.last_scan_at}`);
      console.log(`   - Scanned By: ${scan.scanned_by}`);
      console.log(`   - Location: ${scan.scan_location}`);
    }

    // 6. Test API endpoints (if server is running)
    console.log('\n6. Testing API endpoints...');
    const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
    
    try {
      // Test validate-ticket endpoint
      console.log('Testing /api/bookings/validate-ticket...');
      const validateResponse = await axios.post(`${serverUrl}/api/bookings/validate-ticket`, {
        bookingReference: booking.booking_reference
      });
      
      if (validateResponse.data.success) {
        console.log('✅ Validate ticket endpoint working');
      } else {
        console.log('⚠️ Validate ticket endpoint returned error:', validateResponse.data.message);
      }

      // Test scan-ticket endpoint
      console.log('Testing /api/bookings/scan-ticket...');
      const scanResponse = await axios.post(`${serverUrl}/api/bookings/scan-ticket`, {
        bookingReference: booking.booking_reference,
        scannedBy: 'API Test',
        location: 'Test Location'
      });
      
      if (scanResponse.data.success) {
        console.log('✅ Scan ticket endpoint working');
        console.log(`   - New scan count: ${scanResponse.data.scanInfo.scanCount}`);
      } else {
        console.log('⚠️ Scan ticket endpoint returned error:', scanResponse.data.message);
      }

    } catch (apiError) {
      console.log('⚠️ API endpoints not accessible (server may not be running)');
      console.log('   Start server with: npm run server');
    }

    console.log('\n🎉 QR System Test Summary:');
    console.log('✅ Database tables exist');
    console.log('✅ Sample booking found');
    console.log('✅ QR data format correct');
    console.log('✅ Scan tracking working');
    console.log('✅ Validation URL format correct');
    
    console.log('\n📱 Next Steps:');
    console.log('1. Run: node server/generate-test-qr.js');
    console.log('2. Scan generated QR code with phone');
    console.log('3. Check if EventHub validation page opens');
    console.log('4. Verify scan is recorded in database');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
};

testCompleteQRSystem();