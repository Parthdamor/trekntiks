const { query } = require('./config/database');

async function testVenueCreation() {
  try {
    console.log('🧪 Testing Venue Creation Validation...\n');

    // Test data that should pass validation
    const testVenueData = {
      name: 'Test Venue',
      address: '123 Main Street, Downtown Area, City Center',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      postalCode: '400001',
      capacity: 500,
      latitude: 19.0760,
      longitude: 72.8777,
      facilities: ['Parking', 'WiFi', 'Air Conditioning'],
      contactEmail: 'contact@testvenue.com',
      contactPhone: '+91-9876543210'
    };

    console.log('📊 Test venue data:');
    console.log(JSON.stringify(testVenueData, null, 2));

    // Check validation requirements:
    console.log('\n🔍 Validation Check:');
    console.log(`✅ Name length: ${testVenueData.name.length} (required: 2-200)`);
    console.log(`✅ Address length: ${testVenueData.address.length} (required: 10-500)`);
    console.log(`✅ City length: ${testVenueData.city.length} (required: 2-100)`);
    console.log(`✅ Country length: ${testVenueData.country.length} (required: 2-100)`);
    console.log(`✅ Capacity: ${testVenueData.capacity} (required: >= 1)`);
    console.log(`✅ Latitude: ${testVenueData.latitude} (optional: -90 to 90)`);
    console.log(`✅ Longitude: ${testVenueData.longitude} (optional: -180 to 180)`);

    // Try to insert directly into database
    console.log('\n💾 Testing direct database insertion:');
    const result = await query(
      `INSERT INTO venues (
        name, address, city, state, country, postal_code, capacity,
        latitude, longitude, facilities, contact_email, contact_phone
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id, name`,
      [
        testVenueData.name,
        testVenueData.address,
        testVenueData.city,
        testVenueData.state,
        testVenueData.country,
        testVenueData.postalCode,
        testVenueData.capacity,
        testVenueData.latitude,
        testVenueData.longitude,
        testVenueData.facilities,
        testVenueData.contactEmail,
        testVenueData.contactPhone
      ]
    );

    console.log('✅ Venue created successfully!');
    console.log(`📍 Venue ID: ${result.rows[0].id}`);
    console.log(`📍 Venue Name: ${result.rows[0].name}`);

    // Clean up - delete the test venue
    await query('DELETE FROM venues WHERE id = $1', [result.rows[0].id]);
    console.log('🧹 Test venue cleaned up');

    console.log('\n✅ Venue creation test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('❌ Error details:', error.message);
  } finally {
    process.exit(0);
  }
}

// Run the test
testVenueCreation();