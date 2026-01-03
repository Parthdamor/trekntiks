const QRCode = require('qrcode');
const fs = require('fs');
const { query } = require('./config/database');

const generateTestQR = async () => {
  try {
    console.log('🔍 Generating test QR code...');

    // Get a sample booking
    const bookingResult = await query(`
      SELECT b.id, b.booking_reference, b.user_id, e.title as event_title, e.event_date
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

    // Create QR data (same format as in booking creation)
    const qrData = {
      bookingId: booking.id,
      bookingReference: booking.booking_reference,
      eventTitle: booking.event_title,
      eventDate: booking.event_date,
      validationUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/validate-ticket/${booking.booking_reference}`
    };

    console.log('\n📱 QR Code Data:');
    console.log(JSON.stringify(qrData, null, 2));

    // Generate QR code as PNG file
    const qrCodePath = './test-qr-code.png';
    await QRCode.toFile(qrCodePath, JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      type: 'png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 300
    });

    console.log(`\n✅ QR code generated: ${qrCodePath}`);
    console.log('\n📋 Testing Instructions:');
    console.log('1. Open the generated test-qr-code.png file');
    console.log('2. Scan it with your phone scanner app');
    console.log('3. It should open: ' + qrData.validationUrl);
    console.log('4. Check the database for automatic scan tracking');
    console.log('\n🔍 To check scan data, run:');
    console.log(`   SELECT * FROM ticket_scans WHERE booking_id = ${booking.id};`);

  } catch (error) {
    console.error('❌ QR generation failed:', error);
  } finally {
    process.exit(0);
  }
};

generateTestQR();